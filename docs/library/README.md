# Library

What goes on the drive, in what order, and how it's searched.

**Status, 2026-12-31:** Jaiden has been through the list. A few details are still proposals: [P-13](../proposals.md#p-13-the-k-12-sources-count-as-in) to [P-16](../proposals.md#p-16-the-loading-order-between-maps-and-survivor-library) and [P-24](../proposals.md#p-24-all-of-project-gutenberg-is-the-book-library). The first part is on Jaiden's Mac: all 30 collections are in and passed their checksums. The rest waits for [a 2 TB drive](../open-questions.md#q-7-buy-a-2-tb-drive).

| Page | What's in it |
|---|---|
| [Library decisions](../decisions/library.md) | What Jaiden picked |
| [K-12](k-12.md) | School material, by age |
| [Search](search.md) | How questions find passages, and the link graph |
| [`library-tools/sources.csv`](../../library-tools/sources.csv) | Every file, with size, license and shelf. **The home for those numbers.** |
| [`library-tools/`](../../library-tools/README.md) | Tools that add up drives, build studies and index links |

Totals come from `python3 library-tools/drive_plans.py`. 1 GiB is 1.07 GB.

## On the Mac: 199 GiB

Full English Wikipedia with pictures is 121 GiB and was there already. The Mac has 30 more collections. Without the four bundles below, they come to 78 GiB.

- **Encyclopedia:** World Factbook, Internet Encyclopedia of Philosophy
- **Science and math:** eight LibreTexts shelves, ProofWiki, math Q&A, PhET simulations, Wikibooks, Open Textbook Library
- **Medicine:** MDWiki, MedlinePlus, LibreTexts medicine
- **Repair:** iFixit, home improvement Q&A
- **Survival:** Appropedia, CD3WD, gardening Q&A
- **Classic books:** Wikisource, Gutenberg's English and American literature
- **Not counted:** the four bundles in [Q-8](../open-questions.md#q-8-keep-the-four-bundles-with-no-stated-source)

## On the new drive, in this order

Jaiden set the first and the last. The order between them is [a proposal](../proposals.md#p-16-the-loading-order-between-maps-and-survivor-library).

| Order | What | Size |
|---|---|---|
| 1 | World street map | 112 GiB |
| 2 | Khan Academy with video | 168 GiB |
| 3 | [K-12 extras](k-12.md) | 14 GiB, partly a guess |
| 4 | Studies: medicine and life sciences, math and physics | 80 GiB set aside |
| 5 | All of Project Gutenberg, replacing its two literature shelves | 184 GiB, 154 more than now |
| 6 | Field guides: Army manuals, Ready.gov, USDA canning guide | 10 GiB |
| 7 | Repair, power and radio | 8 GiB |
| 8 | More medicine: military textbooks and manuals, NHS medicine pages, and medical Q&A that Claude added | 6 GiB |
| 9 | Everyday living Q&A | 0.5 GiB |
| 10 | [wikiHow](#wikihow), March 2023 | 44 GiB |
| 11 | Survivor Library | 205 GiB |

The map is vector data from OpenStreetMap, so it stays sharp when zoomed. Nothing has been chosen to [open it with](../work-items.md#w-15-work-out-offline-maps).

## Which drive it needs

**2 TB.** The library is 999 GiB, or 1,019 GiB (1.09 TB) with 20 GiB for index files.

| Drive | Formatted | What's left |
|---|---|---|
| 1 TB | 922 GiB | 97 GiB too small |
| 2 TB | 1,844 GiB | 825 GiB, enough to update any file |

Updating a file means downloading it whole beside the old one. AI models aren't counted.

## wikiHow

World Possible, a nonprofit, lists a copy from March 2023 in its RACHEL library: 46.8 GB, nearly 70,000 illustrated articles. No newer copy is known. It is a RACHEL package, so it has to be converted before the search can read it.

- **Whether wikiHow allows this copy is unknown.** Kiwix deleted its own copies around the end of 2024 because wikiHow asked it to (its post of January 2025).
- **License:** part is Creative Commons and part is all rights reserved, with nothing to tell them apart, by Kiwix's account.
- **If a deck is sold:** it has to come out.

## Studies

There is no ready-made file, so `build_studies.py` makes this shelf. It keeps only papers with open licenses, skips retracted ones, and records each paper's license.

- **Medicine and life sciences:** PubMed Central has over 3.4 million open papers. A trial of 36 came to about 38 KB each, so 60 GiB holds about 1.7 million. Fetching that many one after another takes about ten days (estimate).
- **Math and physics:** arXiv doesn't allow bulk copying of full papers, so this part holds abstracts and links.

## What was checked

All 30 collections were opened and searched on the Mac on 2026-12-31.

- **Readable and searchable:** 29 of them.
- **Browse only:** PhET, which has no text.
- **Needed extra work:** many hold whole books as PDFs, which a library file's own index skips. That hid the four bundles and most of the Open Textbook Library completely. `library-search` now reads 4,808 PDFs, 197,870 pages, into an index of about 0.8 GB beside the library.
- **Still not searchable:** 58 PDFs with no text inside, probably scans. Most are in CD3WD and Appropedia. They need text recognition (OCR), and Survivor Library, which is scans, may need the same.

## Shelves

Each source has one shelf, in the `shelf` column of `sources.csv`.

The search code groups things differently, by six folder names: `math`, `science`, `medicine`, `practical`, `general` and `literature`. They need to be made to agree ([W-13](../work-items.md#w-13-make-the-shelves-agree)).

Videos and maps can be browsed. Only their titles can be searched. PhET's simulations have no text to search.

## Left out

- **WikiMed:** its articles come from MDWiki and Wikipedia, and both are in.
- **OpenStax:** college level, and similar books are already in.
- **Wikipedia for Schools:** a selection of what full Wikipedia has.

## Other options, not picked

| Option | Size | What it adds |
|---|---|---|
| Stack Overflow | 107 GiB | Programming answers |
| Gutenberg's practical shelves | 26 GiB | Already inside all of Gutenberg |
| Crash Course | 23 GiB | Short video courses |
| Wiktionary and Wikivoyage | 15 GiB | A dictionary and a travel guide |
| More science Q&A, Wikiversity, Milne textbooks | 8 GiB | More answers and courses |
| S2 Underground | 5 GiB | Radio and field skills videos |

To see the total with any of them: `python3 library-tools/drive_plans.py --add so wikt`.

## Where the facts came from

Kiwix's catalog, and the publishers' own license and terms pages, all read 2026-12-31. Map sizes are from Protomaps. Two entries in `sources.csv` say their license was not read.
