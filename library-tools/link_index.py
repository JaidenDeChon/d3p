"""Build and read the link index behind the article graph.

The index holds, for every article in one library file, the articles it links to and the articles
that link to it, so one or two steps out can be drawn without opening any page.

  python link_index.py build --zim wikipedia.zim --out wikipedia.links [--workers 4]
  python link_index.py show  --zim wikipedia.zim --index wikipedia.links --page Water --steps 2

Links inside navigation boxes, side boxes, reference lists and page menus are left out, because
they join everything on a topic to everything else.

LibreTexts files need their own route: each page there is an empty shell that forwards to an address
in the site's app, and its text sits beside it as JSON. Both are read here (`Shells`).

On disk: numpy arrays. `*_start` holds one position per article, `*_to` the article numbers. They
are opened as memory maps, so reading takes almost no memory.
"""
from __future__ import annotations

import argparse
import json
import math
import posixpath
import re
from collections import Counter
from collections.abc import Iterable
from concurrent.futures import ProcessPoolExecutor
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from urllib.parse import unquote, urlsplit

import numpy as np
from libzim.reader import Archive
from lxml import etree, html as lxml_html

SKIPPED_CLASSES = frozenset((
    "navbox", "vertical-navbox", "sidebar", "navbox-styles", "metadata", "reflist", "references",
    "mw-references-wrap", "catlinks", "hatnote", "mw-editsection", "noprint", "toc",
    "sphinxsidebar", "related", "footer",
))
SKIPPED_TAGS = ("nav", "footer")
HTML_TYPE = "text/html"
SHELL_LIBRARY_NAME = "libretexts"
SHELL_PAGE = re.compile(r"^index/page_(\d+)$")
SHELL_ADDRESS = re.compile(rb"URL='[^'#]*#([^']+)'")
SHELL_CONTENT = "content/page_content_{}.json"
SHELL_CONTENT_KEY = "htmlBody"
SHELL_HOST = ".libretexts.org"
ARTICLES_PER_JOB = 2000
ID_TYPE = np.uint32
POSITION_TYPE = np.uint64
PATH_CACHE_SIZE = 200_000
DEFAULT_WORKERS = 4
MAX_STEPS = 2
DEFAULT_LINKS_PER_PAGE = 25
DEFAULT_PAGES = 150
MUTUAL_LINK_BONUS = 2.0
ARRAYS = ("entry_ids", "out_start", "out_to", "in_start", "in_to")

_CLASSED = etree.XPath("//*[@class]")
_TAGGED = etree.XPath(" | ".join(f"//{tag}" for tag in SKIPPED_TAGS))
_HREFS = etree.XPath("//a/@href")


def _body_links(page: bytes | str) -> list[str]:
    """Every address the body of a page links to, boxes and menus left out."""
    try:
        tree = lxml_html.document_fromstring(page)
    except (etree.ParserError, ValueError):
        return []
    boxes = [element for element in _CLASSED(tree) if not SKIPPED_CLASSES.isdisjoint(element.get("class").split())]
    for box in boxes + _TAGGED(tree):
        if box.getparent() is not None:
            box.drop_tree()
    return _HREFS(tree)


def linked_paths(page: bytes, own_path: str) -> list[str]:
    """The library paths a page's body links to, in reading order, without repeats."""
    folder = posixpath.dirname(own_path)
    found: dict[str, None] = {}
    for href in _body_links(page):
        parts = urlsplit(href)
        if parts.scheme or parts.netloc or not parts.path:
            continue
        path = posixpath.normpath(posixpath.join(folder, unquote(parts.path)))
        if path != own_path:
            found[path] = None
    return list(found)


def _tidy_address(address: str) -> str:
    return unquote(address).strip("/").casefold()


class Shells:
    """LibreTexts pages, found by the address they forward to."""

    def __init__(self, archive: Archive) -> None:
        self._archive = archive
        self._pages: dict[str, int] = {}
        for number in range(archive.all_entry_count):
            entry = archive.get_entry_by_id(number)
            if SHELL_PAGE.match(entry.path):
                address = SHELL_ADDRESS.search(bytes(entry.get_item().content))
                if address:
                    self._pages[_tidy_address(address.group(1).decode())] = number

    def content(self, path: str) -> str | None:
        """The text of a shell page, or None when the page is not a shell."""
        match = SHELL_PAGE.match(path)
        content_path = SHELL_CONTENT.format(match.group(1)) if match else ""
        if not match or not self._archive.has_entry_by_path(content_path):
            return None
        return json.loads(bytes(self._archive.get_entry_by_path(content_path).get_item().content)).get(SHELL_CONTENT_KEY) or ""

    def targets(self, content: str) -> list[int]:
        found: dict[int, None] = {}
        for href in _body_links(content):
            parts = urlsplit(href)
            address = parts.fragment if parts.fragment.startswith("/") else parts.path
            if parts.netloc and not parts.netloc.endswith(SHELL_HOST):
                continue
            page = self._pages.get(_tidy_address(address))
            if page is not None:
                found[page] = None
        return list(found)


@lru_cache(maxsize=1)
def _shells(zim: str) -> Shells | None:
    """The shell pages of a LibreTexts file, listed once per worker. None for any other library."""
    archive = Archive(zim)
    has_shells = "Name" in archive.metadata_keys and SHELL_LIBRARY_NAME in archive.get_metadata("Name").decode()
    return Shells(archive) if has_shells else None


def _article_links(zim: str, first: int, last: int) -> list[tuple[int, list[int]]]:
    """For entries first..last that are articles: their number and the entry numbers they link to."""
    archive = Archive(zim)
    shells = _shells(zim)

    @lru_cache(maxsize=PATH_CACHE_SIZE)
    def entry_id(path: str) -> int | None:
        if not archive.has_entry_by_path(path):
            return None
        entry = archive.get_entry_by_path(path)
        return entry.get_item()._index if entry.is_redirect else entry._index

    rows = []
    for number in range(first, last):
        entry = archive.get_entry_by_id(number)
        if entry.is_redirect:
            continue
        item = entry.get_item()
        if not item.mimetype.startswith(HTML_TYPE):
            continue
        shell_content = shells.content(entry.path) if shells else None
        if shell_content is not None:
            targets = shells.targets(shell_content)
        else:
            targets = (entry_id(path) for path in linked_paths(bytes(item.content), entry.path))
        rows.append((number, [target for target in dict.fromkeys(targets) if target not in (None, number)]))
    return rows


def _grouped(keys: np.ndarray, values: np.ndarray, size: int) -> tuple[np.ndarray, np.ndarray]:
    order = np.argsort(keys, kind="stable")
    start = np.zeros(size + 1, dtype=POSITION_TYPE)
    np.cumsum(np.bincount(keys, minlength=size), out=start[1:])
    return start, values[order].astype(ID_TYPE)


def build(zim: Path, out: Path, workers: int = DEFAULT_WORKERS) -> tuple[int, int]:
    """Write the index. Returns the number of articles and links."""
    total = Archive(str(zim)).all_entry_count
    jobs = [(str(zim), first, min(first + ARTICLES_PER_JOB, total)) for first in range(0, total, ARTICLES_PER_JOB)]
    ids: list[np.ndarray] = []
    degrees: list[np.ndarray] = []
    targets: list[np.ndarray] = []
    with ProcessPoolExecutor(max_workers=workers) as pool:
        for rows in pool.map(_article_links, *zip(*jobs)):
            ids.append(np.array([number for number, _ in rows], dtype=ID_TYPE))
            degrees.append(np.array([len(links) for _, links in rows], dtype=ID_TYPE))
            targets.append(np.array([link for _, links in rows for link in links], dtype=ID_TYPE))
    entry_ids = np.concatenate(ids)
    raw_targets = np.concatenate(targets)
    sources = np.repeat(np.arange(len(entry_ids)), np.concatenate(degrees))
    # Keep links to articles only, renumbered 0..n-1 in library order.
    place = np.minimum(np.searchsorted(entry_ids, raw_targets), len(entry_ids) - 1)
    is_article = entry_ids[place] == raw_targets
    sources, place = sources[is_article], place[is_article]
    out_start, out_to = _grouped(sources, place, len(entry_ids))
    in_start, in_to = _grouped(place, sources, len(entry_ids))
    out.mkdir(parents=True, exist_ok=True)
    for name, array in zip(ARRAYS, (entry_ids, out_start, out_to, in_start, in_to)):
        np.save(out / f"{name}.npy", array)
    return len(entry_ids), len(out_to)


@dataclass(frozen=True)
class Edge:
    source: int
    target: int


class LinkIndex:
    """Reads an index. Articles are numbered by the index; `path` and `title` turn them into names."""

    def __init__(self, zim: Path, index: Path) -> None:
        self._archive = Archive(str(zim))
        self._ids, self._out_start, self._out_to, self._in_start, self._in_to = (
            np.load(index / f"{name}.npy", mmap_mode="r") for name in ARRAYS
        )

    def number(self, path: str) -> int:
        entry = self._archive.get_entry_by_path(path)
        entry_id = entry.get_item()._index if entry.is_redirect else entry._index
        place = int(np.searchsorted(self._ids, entry_id))
        if place == len(self._ids) or self._ids[place] != entry_id:
            raise KeyError(f"{path} is not an article")
        return place

    def title(self, number: int) -> str:
        return self._archive.get_entry_by_id(int(self._ids[number])).title

    def path(self, number: int) -> str:
        return self._archive.get_entry_by_id(int(self._ids[number])).path

    def links_from(self, number: int) -> np.ndarray:
        return self._out_to[int(self._out_start[number]) : int(self._out_start[number + 1])]

    def links_to(self, number: int) -> np.ndarray:
        return self._in_to[int(self._in_start[number]) : int(self._in_start[number + 1])]

    def strongest(self, number: int, limit: int) -> list[int]:
        """The closest neighbours: links both ways count more, pages everyone links to count less."""
        outgoing, incoming = self.links_from(number), self.links_to(number)
        seen = Counter(outgoing.tolist())
        seen.update(incoming.tolist())
        candidates = np.fromiter(seen, dtype=np.int64, count=len(seen))
        popularity = self._in_start[candidates + 1].astype(np.int64) - self._in_start[candidates].astype(np.int64)
        scores = {
            int(page): (MUTUAL_LINK_BONUS if seen[int(page)] > 1 else 1.0) / math.log(math.e + int(count))
            for page, count in zip(candidates, popularity)
        }
        return sorted(scores, key=lambda page: (-scores[page], page))[:limit]

    def around(
        self,
        number: int,
        steps: int = 1,
        links_per_page: int = DEFAULT_LINKS_PER_PAGE,
        max_pages: int = DEFAULT_PAGES,
    ) -> tuple[list[int], list[Edge]]:
        """Pages within `steps` of a page, nearest first, and every link among them."""
        if not 1 <= steps <= MAX_STEPS:
            raise ValueError(f"steps must be 1 to {MAX_STEPS}")
        pages = {number: None}
        frontier: Iterable[int] = [number]
        for _ in range(steps):
            reached = []
            for page in frontier:
                for neighbour in self.strongest(page, links_per_page):
                    if neighbour not in pages and len(pages) < max_pages:
                        pages[neighbour] = None
                        reached.append(neighbour)
            frontier = reached
        edges = [Edge(page, int(target)) for page in pages for target in self.links_from(page) if int(target) in pages]
        return list(pages), edges


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = parser.add_subparsers(dest="command", required=True)
    builder, shower = commands.add_parser("build"), commands.add_parser("show")
    for command in (builder, shower):
        command.add_argument("--zim", type=Path, required=True)
    builder.add_argument("--out", type=Path, required=True)
    builder.add_argument("--workers", type=int, default=DEFAULT_WORKERS)
    shower.add_argument("--index", type=Path, required=True)
    shower.add_argument("--page", required=True)
    shower.add_argument("--steps", type=int, default=1)
    options = parser.parse_args()
    if options.command == "build":
        articles, links = build(options.zim, options.out, options.workers)
        print(f"{articles} articles, {links} links")
        return
    index = LinkIndex(options.zim, options.index)
    pages, edges = index.around(index.number(options.page), options.steps)
    for page in pages:
        print(index.title(page))
    print(f"{len(pages)} pages, {len(edges)} links")


if __name__ == "__main__":
    main()
