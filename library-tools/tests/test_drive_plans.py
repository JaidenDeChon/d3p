import pytest
from drive_plans import LIBRARY, UNDECIDED, choose, read_sources, total_gib

MAC_COLLECTIONS = 30
UNDECIDED_BUNDLES = 4


@pytest.fixture
def sources():
    return read_sources()


def test_the_mac_holds_wikipedia_and_thirty_collections(sources):
    assert len(choose(sources, (LIBRARY, UNDECIDED))) == MAC_COLLECTIONS + 1


def test_undecided_bundles_are_not_counted(sources):
    undecided = {source.id for source in sources if source.group == UNDECIDED}
    assert len(undecided) == UNDECIDED_BUNDLES and not undecided & {source.id for source in choose(sources)}


def test_all_of_gutenberg_takes_the_place_of_the_two_shelves(sources):
    ids = {source.id for source in choose(sources)}
    assert "pgall" in ids and not ids & {"pg_pr", "pg_ps"}


def test_named_sources_are_added(sources):
    assert total_gib(choose(sources, added=["so"])) > total_gib(choose(sources))


def test_ids_are_unique_and_point_at_real_rows(sources):
    ids = [source.id for source in sources]
    assert len(ids) == len(set(ids)) and all(source.replaces <= set(ids) for source in sources)


def test_a_wrong_name_is_refused(sources):
    with pytest.raises(ValueError):
        choose(sources, added=["nope"])
