# Search

How a question finds the right passage. Tests are from 2026-12-31.

## What exists

`library-search/` finds passages in the library files, ranks them, and gives each a number to cite. It works from a terminal and as tools an AI model can call. **Its [README](https://github.com/JaidenDeChon/d3p-library-search#readme) is the home for how it works and how to use it.** To build on it, start at its `tools.mjs`.

It is there for the app to use. Using it is [a proposal](../proposals.md#p-22-the-parts-underneath).

## What the app still needs on top

- **Short searches.** The model should turn a question into a few keywords. `library-search` leaves that to the model.
- **A limit per source,** so one big collection can't crowd out the rest. It limits passages per page, not per source.
- **Pages to open.** Only Wikipedia sources have a link so far.
- **Later, search by meaning,** for questions whose words don't appear in the article ([P-17](../proposals.md#p-17-search-by-keywords-first-by-meaning-later)).

**Never pass a raw question to the index inside a library file.** It only returns pages that contain every word.

**Books inside library files are often PDFs,** and the index inside the file skips them. `library-search` makes a separate index of their text, which has to be made again when a collection is added or updated.

**LibreTexts needs its own reader,** because its pages are empty shells. The `library-search` README says where the text is. `link_index.py` handles it too, and so must anything else that opens those files.

## Why keywords first

483 pages of Python documentation packed as a library file, with 20 everyday questions. "Found" means a right page was in the first five.

| Method | Found | Right page first |
|---|---|---|
| Built-in index, raw question | 4 of 20 | 3 |
| Built-in index, every pair of words, no model | 9 of 20 | 7 |
| Separate keyword index, any word | 12 of 20 | 5 |
| **Built-in index, short searches written by a model** | **20 of 20** | **19** |
| By meaning, WordLlama (16 MB) | 16 of 20 | 10 |
| By meaning, Universal Sentence Encoder lite | 9 of 20 | 2 |
| Model keywords and meaning together | 19 of 20 | 15 |

**Don't read too much into it.** A large model that knows Python well wrote those searches, so a small one will do worse. The meaning models are older and lighter than today's best. No real Wikipedia file was used. The test with a small local model is in [Models](../models.md#answers-with-and-without-the-library).

## What each costs

| | Keywords, built in | By meaning |
|---|---|---|
| Space | Already in each file | All of Wikipedia: 15.9 GB compact, 63.7 GB full |
| Memory | 81 to 91 MB | 2 GB or more for all of Wikipedia |
| Speed | 4 to 24 ms a search | 15 ms to read the question, plus the search |
| Preparation | None | About 11 days for Wikipedia on 4 processor cores, so do it once on a faster computer |

A lighter choice is an index of only Wikipedia's 7.1 million introductions, about 2.7 GB. These are estimates from the small test.

## Link graph

For [UI-14](../decisions/interface.md#ui-14-a-graph-of-linked-pages).

- **One step out** can be read live from the page.
- **Two steps out, and "what links here",** need an index made ahead. `library-tools/link_index.py` makes it. On the 483-page sample two steps took 2.4 ms.
- **For all of Wikipedia:** about 1.3 GB, and 2 to 3 hours on four cores. Both are estimates.
- **Menus are left out.** The boxes at the foot of Wikipedia pages link everything on a topic to everything else.
- **Books, Q&A and papers have few links.** "Similar articles" would suit them once there's an index by meaning.
