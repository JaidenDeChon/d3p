"""Add up the agreed library from sources.csv and say which drive it needs.

  python drive_plans.py                    the agreed list
  python drive_plans.py --add so wikt      the agreed list plus any other sources, by id

The `group` column decides what counts: "library" is on the Mac now, "new drive" is picked and waits
for the bigger drive. Everything else counts only when named.
"""
from __future__ import annotations

import argparse
import csv
from collections.abc import Iterable
from dataclasses import dataclass
from pathlib import Path

SOURCES_CSV = Path(__file__).resolve().parent / "sources.csv"
LIST_SEPARATOR = ";"
LIBRARY = "library"
NEW_DRIVE = "new drive"
UNDECIDED = "undecided"
AGREED = (LIBRARY, NEW_DRIVE)
BYTES_PER_GIB = 1024**3
DRIVE_BYTES = {"1 TB": 10**12, "2 TB": 2 * 10**12, "4 TB": 4 * 10**12}
FORMAT_OVERHEAD = 0.01
INDEX_GIB = 20
"""Link index (about 1.3 GB) plus a meaning index of Wikipedia (about 16 GB), rounded up."""


@dataclass(frozen=True)
class Source:
    id: str
    group: str
    name: str
    size_gib: float
    replaces: frozenset[str]


def read_sources(path: Path = SOURCES_CSV) -> list[Source]:
    with path.open(newline="") as handle:
        return [
            Source(
                id=row["id"],
                group=row["group"],
                name=row["source"],
                size_gib=float(row["size_GiB"]),
                replaces=frozenset(row["replaces"].split(LIST_SEPARATOR)) - {""},
            )
            for row in csv.DictReader(handle)
        ]


def choose(sources: list[Source], groups: Iterable[str] = AGREED, added: Iterable[str] = ()) -> list[Source]:
    """The sources in these groups plus the named ones, without whatever any of them replaces."""
    groups, added = set(groups), set(added)
    unknown = added - {source.id for source in sources}
    if unknown:
        raise ValueError(f"not in sources.csv: {', '.join(sorted(unknown))}")
    chosen = [source for source in sources if source.group in groups or source.id in added]
    replaced = frozenset().union(*(source.replaces for source in chosen))
    return [source for source in chosen if source.id not in replaced]


def total_gib(sources: list[Source]) -> float:
    return sum(source.size_gib for source in sources)


def usable_gib(drive: str) -> float:
    return DRIVE_BYTES[drive] * (1 - FORMAT_OVERHEAD) / BYTES_PER_GIB


def report(title: str, chosen: list[Source]) -> None:
    needed = total_gib(chosen) + INDEX_GIB
    update_room = max(source.size_gib for source in chosen)
    print(f"\n{title}: {total_gib(chosen):,.0f} GiB, {needed:,.0f} GiB ({needed * BYTES_PER_GIB / 10**12:.2f} TB) with the index files")
    for drive in DRIVE_BYTES:
        free = usable_gib(drive) - needed
        if free < 0:
            verdict = f"too small by {-free:,.0f} GiB"
        elif free < update_room:
            verdict = f"{free:,.0f} GiB free, too little to update the largest file ({update_room:,.0f} GiB)"
        else:
            verdict = f"{free:,.0f} GiB free, enough to update any file"
        print(f"  {drive} ({usable_gib(drive):,.0f} GiB formatted): {verdict}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--add", nargs="+", default=[], metavar="ID")
    added = parser.parse_args().add
    sources = read_sources()
    try:
        agreed = choose(sources, added=added)
    except ValueError as error:
        parser.error(str(error))
    for group in (LIBRARY, NEW_DRIVE, UNDECIDED):
        print(f"{group}: {total_gib([source for source in sources if source.group == group]):,.1f} GiB")
    report("Agreed list with additions" if added else "Agreed list", agreed)


if __name__ == "__main__":
    main()
