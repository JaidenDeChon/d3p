# ddp

An offline cyberdeck in a Pelican case: local AI models, an app for asking them questions, and a large reference library they answer from. Jaiden owns the project and makes the decisions.

The app's first version, the library search and some library tools exist. Nothing has been bought.

## Where things are

| Looking for | Go to |
|---|---|
| What this is and who it's for | `docs/vision.md` |
| What Jaiden decided | `docs/decisions/` (product, interface, library, hardware) |
| What Claude suggested and Jaiden hasn't answered | `docs/proposals.md` |
| Questions waiting for Jaiden, with options | `docs/open-questions.md` |
| Work that can become tasks, and what each piece waits on | `docs/work-items.md` |
| The app: status, screens, design system, software compared | `docs/interface/` |
| AI models: sizes, speeds, tests | `docs/models.md` |
| The library: contents, order, drive size, search | `docs/library/` |
| The case, computer, battery, screen, parts, prices | `docs/hardware/` |
| What changes if a deck is ever sold | `docs/if-sold.md` |
| The app's code, and how to run it (Vue, Node) | `app/` |
| Library search code (submodule, its own repo) | `library-search/` |
| Library data and builders (Python) | `library-tools/` |
| One chat made four ways, to compare (Vue) | `ui-samples/` |

## Working rules

- Decided, proposed and open are three different things, kept in three places. Never write a proposal as a decision, and never build on one as if it were settled.
- For the hardware, Jaiden designs and Claude assists. Bring facts and options for the part Jaiden is on. Don't design ahead.
- Buy nothing without Jaiden's yes to that purchase.
- Prices, sizes, versions and speeds were read on the date given beside them. Check them again before relying on them.
- When Jaiden decides something, use the `record-decision` skill.
- Clear out what no longer matters. These plans are here to be used, so delete a page or entry once it stops being useful instead of letting it go stale. Git keeps the history. Keep decisions that still explain why something is the way it is.
- The project is open source and this repo is public. Plans, prices and design quotes belong here. Personal details, private links and file paths from someone's computer don't.

## Code

- Readable and maintainable beats clever. No magic numbers.
- Names are kebab-case. Python modules use underscores, because Python can't import a hyphen.
- The app is Vue and TypeScript.
- Everything a person can press gets the glow and the sinking bounce by default ([UI-29](docs/decisions/interface.md#ui-29-everything-you-can-press-glows-and-sinks)), added by `app/src/press.ts`. Links made of words only change color, underline and sink.
- One gap, `--pad`, sets the padding everywhere ([UI-32](docs/decisions/interface.md#ui-32-one-padding-everywhere)).
- Things that move take about 300 ms. Color changes and fades take about 100 ms.
- A pull request that changes the UI shows before and after screenshots in its description, and Jaiden merges it.
- Don't add a license to this repo until Jaiden picks one ([Q-9](docs/open-questions.md#q-9-which-license-for-this-repo)).

## Commands

```sh
git submodule update --init                    # fetches library-search
python3 scripts/check-docs.py                  # links and ids in the docs
(cd library-tools && python3 -m pytest)        # Python 3.12+, install requirements.txt first
(cd app && npm ci && npm run types && npm test) # needs library-search's packages too, see app/README.md
(cd ui-samples && npm ci --ignore-scripts && npm run build && npm test)
```

To change `library-search`, commit and push inside that folder first, then commit the updated pointer here.
