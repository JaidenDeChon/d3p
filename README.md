# ddp

Digital doomsday prep: local AI models, Wikipedia and a reference library, all in one app that works with no internet.

| Folder | What it is |
|---|---|
| `app/` | The app: ask the local AI, and read and search the library. |
| `library-search/` | Submodule. Searches offline Kiwix `.zim` collections so a model can answer from them and cite its sources. |
| `docs/` | The plans: vision, decisions, proposals, open questions, work items, and a folder each for the interface, library and hardware. |
| `library-tools/` | The list of library sources, and tools that add up drive space, build a studies shelf and index links between articles. |
| `ui-samples/` | One offline chat made four ways, to compare design systems. Not the app. |
| `CLAUDE.md` | The map and working rules Claude reads first. |

Clone it with its submodule:

```sh
git clone --recurse-submodules https://github.com/JaidenDeChon/ddp.git
```

Already cloned? Run `git submodule update --init`.

To work on `library-search`, commit and push inside that folder first, then commit the updated pointer here.
