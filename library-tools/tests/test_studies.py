import csv
from pathlib import Path

import build_studies
from build_studies import Paper, append_records, parse_arxiv_page, read_records, split_s3_url, wanted_pmc_paper

META = {"is_pmc_openaccess": True, "is_retracted": False, "license_code": "CC BY", "text_url": "s3://pmc-oa-opendata/PMC1.1/PMC1.1.txt?md5=ab"}

ARXIV_PAGE = b"""<OAI-PMH xmlns="http://www.openarchives.org/OAI/2.0/"><ListRecords>
<record><metadata><arXiv xmlns="http://arxiv.org/OAI/arXiv/"><id>2401.00001</id><created>2024-01-01</created>
<authors><author><keyname>Noether</keyname><forenames>E.</forenames></author></authors><title>Open
 paper</title><categories>math.NA</categories><license>http://creativecommons.org/licenses/by/4.0/</license>
<abstract>About rings.</abstract></arXiv></metadata></record>
<record><metadata><arXiv xmlns="http://arxiv.org/OAI/arXiv/"><id>math/0101001</id><created>2001-01-01</created>
<title>Closed paper</title><categories>math.AG</categories>
<license>http://arxiv.org/licenses/nonexclusive-distrib/1.0/</license><abstract>About curves.</abstract></arXiv></metadata></record>
<resumptionToken>next-page</resumptionToken></ListRecords></OAI-PMH>"""


def test_only_open_current_papers_are_kept():
    assert wanted_pmc_paper(META)
    for change in ({"license_code": "CC BY-NC"}, {"license_code": "CC BY-ND"}, {"license_code": "TDM"}, {"is_retracted": True}, {"text_url": None}):
        assert not wanted_pmc_paper({**META, **change})


def test_bucket_address_and_checksum():
    assert split_s3_url(META["text_url"]) == ("https://pmc-oa-opendata.s3.amazonaws.com/PMC1.1/PMC1.1.txt", "ab")


def test_arxiv_licenses_are_told_apart():
    papers, token = parse_arxiv_page(ARXIV_PAGE)
    assert token == "next-page"
    assert [(paper.id, paper.redistributable, abstract) for paper, abstract in papers] == [
        ("2401.00001", True, "About rings."), ("math/0101001", False, "About curves.")]
    assert papers[0][0].title == "Open paper" and papers[0][0].citation.startswith("E. Noether.")


def test_arxiv_follows_pages_and_skips_known(tmp_path, monkeypatch):
    asked = []
    pages = [ARXIV_PAGE, ARXIV_PAGE.replace(b"next-page", b"").replace(b"2401.00001", b"2401.00002")]
    monkeypatch.setattr(build_studies, "get_bytes", lambda url, limiter: asked.append(url) or pages[len(asked) - 1])
    found = [paper.id for paper in build_studies.arxiv_papers("math", tmp_path, {"math/0101001"})]
    assert found == ["2401.00001", "2401.00002"] and "resumptionToken=next-page" in asked[1]


def test_records_survive_a_restart(tmp_path):
    paper = Paper("1", "arXiv", "T", "C", "CC0", False, "p", "t", "", "2026-12-31")
    append_records(tmp_path, iter([paper]))
    append_records(tmp_path, iter([Paper(**{**paper.__dict__, "id": "2"})]))
    assert [(record.id, record.redistributable) for record in read_records(tmp_path)] == [("1", False), ("2", False)]
