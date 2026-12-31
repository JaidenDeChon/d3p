# Library tools

Python tools for the [library](../docs/library/README.md). They need Python 3.12 or newer.

| File | What it does |
|---|---|
| `sources.csv` | Every source: file name, size, license, shelf, and where it stands |
| `drive_plans.py` | Adds up the agreed library and says which drive it needs |
| `build_studies.py` | Collects openly licensed papers and packs them into a library file |
| `link_index.py` | Indexes the links between articles, for the graph |
| `fetch.py` | Downloads with rate limits, resume and checksums, for the others to use |

```sh
python3 -m pip install -r requirements.txt
python3 -m pytest                              # 21 tests
python3 drive_plans.py                         # the agreed list
python3 drive_plans.py --add so wikt           # with other sources, by id
```

Each file starts with examples of how to run it.

## sources.csv

Edit it by hand. The `group` column decides what counts:

| Group | Meaning |
|---|---|
| `library` | On the Mac, or downloading there |
| `new drive` | Picked, and waiting for the new drive. `new_drive_order` is the order. |
| `undecided` | Waiting for Jaiden's answer |
| `option` | Could be added |
| `smaller version` | A smaller stand-in for something already in |
| `not available` | No permitted copy |

`replaces` names a source this one takes the place of, so nothing is counted twice.

## Limits

- `build_studies.py` has run on 36 papers from PubMed Central. Searching it by topic, and arXiv's feed, are untested against the real services.
- `link_index.py` has run on a 483-page sample and an imitation of LibreTexts, not on full Wikipedia.
- Kiwix files are downloaded by a script on Jaiden's Mac that isn't in this repo.
