import json
from pathlib import Path

import pytest
from link_index import Edge, LinkIndex, build
from make_zim import make_zim


def body(*hrefs: str, extra: str = "") -> str:
    return "<html><body>" + "".join(f"<a href='{href}'>x</a>" for href in hrefs) + extra + "</body></html>"


@pytest.fixture
def index(tmp_path: Path) -> LinkIndex:
    zim = make_zim(
        tmp_path / "wiki.zim",
        {
            "Water": body("Ice", "./Steam#Uses", "Frozen_water", "https://example.org/Ice", "Missing", "Water",
                          extra="<div class='navbox'><a href='Salt'>x</a></div>"),
            "Ice": body("Water"),
            "Steam": body("Engine"),
            "Engine": body("Steam"),
            "Salt": body("Water"),
        },
        redirects={"Frozen_water": "Ice"},
    )
    build(zim, tmp_path / "links", workers=1)
    return LinkIndex(zim, tmp_path / "links")


def names(index: LinkIndex, numbers) -> set[str]:
    return {index.path(int(number)) for number in numbers}


def test_outgoing_links_follow_redirects_and_skip_boxes(index):
    assert names(index, index.links_from(index.number("Water"))) == {"Ice", "Steam"}


def test_incoming_links(index):
    assert names(index, index.links_to(index.number("Water"))) == {"Ice", "Salt"}


def test_redirect_opens_the_same_article(index):
    assert index.number("Frozen_water") == index.number("Ice")


def test_one_and_two_steps(index):
    water = index.number("Water")
    one, _ = index.around(water, 1)
    two, edges = index.around(water, 2)
    assert names(index, one) == {"Water", "Ice", "Steam", "Salt"}
    assert names(index, two) == {"Water", "Ice", "Steam", "Salt", "Engine"}
    assert Edge(index.number("Steam"), index.number("Engine")) in edges


def test_links_both_ways_come_first(index):
    assert index.path(index.strongest(index.number("Water"), 1)[0]) == "Ice"


def test_page_limit_holds(index):
    assert len(index.around(index.number("Water"), 2, max_pages=2)[0]) == 2


def test_libretexts_shells(tmp_path):
    def shell(address: str) -> str:
        return f"""<html><head><meta http-equiv="refresh" content="0;URL='../index.html#{address}'" /></head><body></body></html>"""

    zim = make_zim(
        tmp_path / "libretexts.zim",
        {
            "index/page_1": shell("/Bookshelves/Algebra/Roots_(Algebra)"),
            "index/page_2": shell("/Bookshelves/Algebra/Lines"),
            "index/page_3": shell("/Bookshelves/Algebra/Planes"),
            "content/page_content_1.json": json.dumps({"htmlBody": body("#/Bookshelves/Algebra/Lines", "https://math.libretexts.org/Bookshelves/Algebra/Planes", "https://example.org/Bookshelves/Algebra/Lines")}),
            "content/page_content_2.json": json.dumps({"htmlBody": body("#/Bookshelves/Algebra/Roots_%28Algebra%29")}),
            "content/page_content_3.json": json.dumps({"htmlBody": ""}),
        },
        name="libretexts.org_en_math",
    )
    assert build(zim, tmp_path / "links", workers=1) == (3, 3)
    index = LinkIndex(zim, tmp_path / "links")
    assert names(index, index.links_from(index.number("index/page_1"))) == {"index/page_2", "index/page_3"}
