"""Build the Studies shelf: openly licensed papers, each with its license recorded.

PubMed Central: metadata and full text come from NLM's public bucket, the route it documents for
bulk use. Papers are picked by an ESearch query, or by walking the bucket's metadata list.
arXiv: descriptive metadata (CC0) comes from OAI-PMH. Full text is NOT fetched, because arXiv
allows full-content harvesting only through its paid bucket or a special arrangement. The list
marks which papers carry a license that allows redistribution.

Examples
  python build_studies.py pmc --query "hypothermia treatment" --limit 200 --out studies
  python build_studies.py pmc --prefix PMC128000 --limit 36 --out studies
  python build_studies.py arxiv --set math:math:NA --limit 200 --out studies
  python build_studies.py pack --out studies --zim studies.zim
"""
from __future__ import annotations

import argparse
import csv
import datetime as dt
import html
import json
import re
import urllib.parse
import xml.etree.ElementTree as ET
from collections.abc import Iterator
from dataclasses import asdict, dataclass, fields
from itertools import islice
from pathlib import Path

from fetch import RateLimiter, download, get_bytes

PMC_BUCKET = "https://pmc-oa-opendata.s3.amazonaws.com"
PMC_S3_SCHEME = "s3://pmc-oa-opendata/"
PMC_ARTICLE_PAGE = "https://pmc.ncbi.nlm.nih.gov/articles/"
PMC_METADATA_PREFIX = "metadata/"
PMC_CHECKSUM = "md5"
PMC_LIST_PAGE_SIZE = 200
PMC_SECONDS_BETWEEN_REQUESTS = 0.1
S3_NAMESPACE = "{http://s3.amazonaws.com/doc/2006-03-01/}"

ESEARCH_URL = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi"
ESEARCH_REQUESTS_PER_SECOND = 3
ESEARCH_PAGE_SIZE = 1000
ESEARCH_LICENSE_FILTER = (
    "(cc0_license[Filter] OR cc_by_license[Filter] OR cc_by-sa_license[Filter])"
    " AND open_access[Filter]"
)

ARXIV_OAI_URL = "https://oaipmh.arxiv.org/oai"
ARXIV_SECONDS_BETWEEN_REQUESTS = 3.0
ARXIV_ABSTRACT_PAGE = "https://arxiv.org/abs/"
OAI = "{http://www.openarchives.org/OAI/2.0/}"
ARXIV = "{http://arxiv.org/OAI/arXiv/}"

# No-derivatives and non-commercial licenses are left out: packing changes the format, and the
# device may be sold one day.
OPEN_PMC_LICENSES = {"CC0", "CC BY", "CC BY-SA"}
OPEN_ARXIV_LICENSE = re.compile(
    r"^https?://creativecommons\.org/(publicdomain/zero|licenses/by|licenses/by-sa)/"
)

RECORDS_FILE = "papers.csv"
TEXT_DIR = "text"
ZIM_LANGUAGE = "eng"
SHELF_TITLE = "Studies"
SHELF_DESCRIPTION = "Openly licensed papers"
NLM_NOTICE = (
    "Source: PubMed Central Article Datasets, US National Library of Medicine (NLM), accessed {date}. "
    "This copy may not be the most current version. NLM does not endorse this product."
)


@dataclass(frozen=True)
class Paper:
    id: str
    source: str
    title: str
    citation: str
    license: str
    redistributable: bool
    page: str
    text_file: str
    checksum: str
    accessed: str


def today() -> str:
    return dt.date.today().isoformat()


# --- PubMed Central ---------------------------------------------------------------------------


def listed_article_versions(prefix: str, limiter: RateLimiter) -> Iterator[str]:
    token = ""
    while True:
        query = {
            "list-type": "2",
            "prefix": PMC_METADATA_PREFIX + prefix,
            "max-keys": str(PMC_LIST_PAGE_SIZE),
        }
        if token:
            query["continuation-token"] = token
        root = ET.fromstring(get_bytes(f"{PMC_BUCKET}/?{urllib.parse.urlencode(query)}", limiter))
        for key in root.iter(f"{S3_NAMESPACE}Key"):
            yield Path(key.text or "").stem
        token = root.findtext(f"{S3_NAMESPACE}NextContinuationToken") or ""
        if not token:
            return


def searched_article_versions(query: str, limiter: RateLimiter) -> Iterator[str]:
    search_limiter = RateLimiter(1 / ESEARCH_REQUESTS_PER_SECOND)
    start = 0
    while True:
        parameters = urllib.parse.urlencode(
            {
                "db": "pmc",
                "term": f"({query}) AND {ESEARCH_LICENSE_FILTER}",
                "retmode": "json",
                "retstart": start,
                "retmax": ESEARCH_PAGE_SIZE,
                "sort": "relevance",
            }
        )
        found = json.loads(get_bytes(f"{ESEARCH_URL}?{parameters}", search_limiter))
        ids = found["esearchresult"]["idlist"]
        if not ids:
            return
        for number in ids:
            versions = list(listed_article_versions(f"PMC{number}.", limiter))
            if versions:
                yield max(versions, key=lambda name: int(name.rsplit(".", 1)[1]))
        start += len(ids)


def split_s3_url(url: str) -> tuple[str, str]:
    """Turn the bucket's s3://...?md5=... address into an https address and its checksum."""
    address, _, query = url.partition("?")
    checksum = urllib.parse.parse_qs(query)[PMC_CHECKSUM][0]
    key = urllib.parse.quote(address.removeprefix(PMC_S3_SCHEME))
    return f"{PMC_BUCKET}/{key}", checksum


def wanted_pmc_paper(meta: dict) -> bool:
    return (
        meta["is_pmc_openaccess"]
        and not meta["is_retracted"]
        and meta["license_code"] in OPEN_PMC_LICENSES
        and bool(meta.get("text_url"))
    )


def pmc_papers(names: Iterator[str], out: Path, known: set[str], limiter: RateLimiter) -> Iterator[Paper]:
    for name in names:
        if name in known:
            continue
        meta = json.loads(get_bytes(f"{PMC_BUCKET}/{PMC_METADATA_PREFIX}{name}.json", limiter))
        if not wanted_pmc_paper(meta):
            continue
        url, checksum = split_s3_url(meta["text_url"])
        text = Path(TEXT_DIR) / f"{name}.txt"
        download(url, out / text, PMC_CHECKSUM, checksum, limiter)
        yield Paper(
            id=name,
            source="PubMed Central",
            title=meta["title"],
            citation=meta["citation"],
            license=meta["license_code"],
            redistributable=True,
            page=f"{PMC_ARTICLE_PAGE}{meta['pmcid']}/",
            text_file=str(text),
            checksum=f"{PMC_CHECKSUM}:{checksum}",
            accessed=today(),
        )


# --- arXiv ------------------------------------------------------------------------------------


def parse_arxiv_page(xml: bytes) -> tuple[list[tuple[Paper, str]], str]:
    """Read one OAI-PMH page into papers with their abstracts, and the token for the next page."""
    root = ET.fromstring(xml)
    papers = []
    for record in root.iter(f"{ARXIV}arXiv"):
        field = lambda name: " ".join((record.findtext(f"{ARXIV}{name}") or "").split())
        authors = ", ".join(
            f"{author.findtext(f'{ARXIV}forenames') or ''} {author.findtext(f'{ARXIV}keyname') or ''}".strip()
            for author in record.iter(f"{ARXIV}author")
        )
        license_url = field("license")
        paper = Paper(
            id=field("id"),
            source="arXiv",
            title=field("title"),
            citation=f"{authors}. arXiv:{field('id')} ({field('created')}), {field('categories')}",
            license=license_url or "arXiv default license",
            redistributable=bool(OPEN_ARXIV_LICENSE.match(license_url)),
            page=ARXIV_ABSTRACT_PAGE + field("id"),
            text_file="",
            checksum="",
            accessed=today(),
        )
        papers.append((paper, field("abstract")))
    return papers, (root.findtext(f".//{OAI}resumptionToken") or "").strip()


def arxiv_papers(set_name: str, out: Path, known: set[str]) -> Iterator[Paper]:
    limiter = RateLimiter(ARXIV_SECONDS_BETWEEN_REQUESTS)
    query = {"verb": "ListRecords", "metadataPrefix": "arXiv", "set": set_name}
    while True:
        page, token = parse_arxiv_page(get_bytes(f"{ARXIV_OAI_URL}?{urllib.parse.urlencode(query)}", limiter))
        for paper, abstract in page:
            if paper.id in known:
                continue
            text = Path(TEXT_DIR) / f"arxiv-{paper.id.replace('/', '_')}.txt"
            (out / text).parent.mkdir(parents=True, exist_ok=True)
            (out / text).write_text(abstract)
            yield Paper(**{**asdict(paper), "text_file": str(text)})
        if not token:
            return
        query = {"verb": "ListRecords", "resumptionToken": token}


# --- Records and packing ----------------------------------------------------------------------


def read_records(out: Path) -> list[Paper]:
    path = out / RECORDS_FILE
    if not path.exists():
        return []
    with path.open(newline="") as handle:
        return [
            Paper(**{**row, "redistributable": row["redistributable"] == str(True)})
            for row in csv.DictReader(handle)
        ]


def append_records(out: Path, papers: Iterator[Paper]) -> int:
    """Write each paper as it arrives, so a stopped run carries on where it was."""
    path = out / RECORDS_FILE
    out.mkdir(parents=True, exist_ok=True)
    is_new = not path.exists()
    count = 0
    with path.open("a", newline="") as handle:
        writer = csv.DictWriter(handle, [field.name for field in fields(Paper)])
        if is_new:
            writer.writeheader()
        for paper in papers:
            writer.writerow(asdict(paper))
            handle.flush()
            count += 1
    return count


def paper_html(paper: Paper, text: str) -> str:
    notice = NLM_NOTICE.format(date=paper.accessed) if paper.source == "PubMed Central" else ""
    paragraphs = "".join(f"<p>{html.escape(part)}</p>" for part in re.split(r"\n\s*\n|\n", text) if part.strip())
    return (
        f"<!doctype html><html lang='en'><head><meta charset='utf-8'><title>{html.escape(paper.title)}</title></head>"
        f"<body><h1>{html.escape(paper.title)}</h1><p>{html.escape(paper.citation)}</p>{paragraphs}"
        f"<footer><p>License: {html.escape(paper.license)}. <a href='{html.escape(paper.page)}'>Original</a></p>"
        f"<p>{html.escape(notice)}</p></footer></body></html>"
    )


def pack(out: Path, target: Path) -> int:
    """Pack the shelf into one searchable library file, the same format as the rest."""
    from libzim.writer import Creator, Hint, Item, StringProvider

    class Page(Item):
        def __init__(self, path: str, title: str, content: str) -> None:
            super().__init__()
            self._path, self._title, self._content = path, title, content

        def get_path(self) -> str:
            return self._path

        def get_title(self) -> str:
            return self._title

        def get_mimetype(self) -> str:
            return "text/html"

        def get_contentprovider(self) -> StringProvider:
            return StringProvider(self._content)

        def get_hints(self) -> dict:
            return {Hint.FRONT_ARTICLE: True}

    papers = [paper for paper in read_records(out) if paper.text_file]
    if not papers:
        raise SystemExit("Nothing to pack yet: collect some papers first.")
    index = "".join(f"<li><a href='{p.id}'>{html.escape(p.title)}</a> ({html.escape(p.license)})</li>" for p in papers)
    with Creator(target).config_indexing(True, ZIM_LANGUAGE) as creator:
        creator.set_mainpath("index")
        creator.add_item(Page("index", SHELF_TITLE, f"<html><body><h1>{SHELF_TITLE}</h1><ul>{index}</ul></body></html>"))
        for paper in papers:
            creator.add_item(Page(paper.id, paper.title, paper_html(paper, (out / paper.text_file).read_text())))
        for name, value in {
            "Title": SHELF_TITLE,
            "Description": SHELF_DESCRIPTION,
            "Language": ZIM_LANGUAGE,
            "Name": "studies_en_open",
            "Creator": "Paper authors, credited on each page",
            "Publisher": "Built locally",
            "Date": today(),
        }.items():
            creator.add_metadata(name, value)
    return len(papers)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = parser.add_subparsers(dest="command", required=True)
    pmc = commands.add_parser("pmc")
    how = pmc.add_mutually_exclusive_group(required=True)
    how.add_argument("--query", help="an ESearch query; license filters are added")
    how.add_argument("--prefix", help="walk the bucket from this PMC number prefix")
    arxiv = commands.add_parser("arxiv")
    arxiv.add_argument("--set", required=True, help="an OAI-PMH set, such as math:math:NA")
    packer = commands.add_parser("pack")
    packer.add_argument("--zim", type=Path, required=True)
    for command in (pmc, arxiv):
        command.add_argument("--limit", type=int, required=True, help="most new papers to add")
    for command in (pmc, arxiv, packer):
        command.add_argument("--out", type=Path, required=True)
    options = parser.parse_args()

    if options.command == "pack":
        print(f"packed {pack(options.out, options.zim)} papers into {options.zim}")
        return
    known = {paper.id for paper in read_records(options.out)}
    if options.command == "pmc":
        limiter = RateLimiter(PMC_SECONDS_BETWEEN_REQUESTS)
        names = (
            searched_article_versions(options.query, limiter)
            if options.query
            else listed_article_versions(options.prefix, limiter)
        )
        papers = pmc_papers(names, options.out, known, limiter)
    else:
        papers = arxiv_papers(options.set, options.out, known)
    print(f"added {append_records(options.out, islice(papers, options.limit))} papers")


if __name__ == "__main__":
    main()
