# d3p

Digital doomsday prep: local AI models, Wikipedia and a reference library, all in one app that works with no internet.

| Folder | What it is |
|---|---|
| `library-search/` | Submodule. Searches offline Kiwix `.zim` collections so a model can answer from them and cite its sources. |

Clone it with its submodule:

```sh
git clone --recurse-submodules https://github.com/JaidenDeChon/d3p.git
```

Already cloned? Run `git submodule update --init`.

To work on `library-search`, commit and push inside that folder first, then commit the updated pointer here.
