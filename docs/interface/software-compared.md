# Software compared

Read 2026-12-31. For licenses if a deck is sold, see [if-sold.md](../if-sold.md#software).

## Pretty Wiki

Jaiden's own app for reading an offline Wikipedia. Before Jaiden chose [a new app](../decisions/product.md#prd-7-one-new-app-that-combines-everything), Claude had suggested building on it. What it has that the new app could use:

- It reads the same `.zim` library files.
- It has article pages, link previews, a sidebar and header, and a Command K search.
- It is Vue, on Nuxt and shadcn-vue. The new app uses [Nuxt UI](../decisions/interface.md#ui-28-nuxt-ui-made-to-feel-like-swiftui), so parts taken from it need restyling.

It opens one collection at a time, and has no chat, profiles or local model. How much to take from it is [Q-2](../open-questions.md#q-2-how-much-of-pretty-wiki-goes-into-the-new-app). The search work that goes beyond it is in `library-search/`.

## Project NOMAD

The closest thing that exists: free, Apache 2.0, with local AI chat, offline Wikipedia, courses and maps. Its source was read at version 1.37.0.

- Its AI can answer from Wikipedia, but only after making its own index of the whole file. By its own ratios that is about 114 GB more for the 52 GB text-only copy.
- It shows sources as titles, not links.
- It is React, needs Docker, MySQL, Redis and Qdrant, and officially runs on x86 only.

## Ember

The closest match in how it answers: it searches the library files directly and links its citations. MIT, built with Tauri and React. It works with Gemma models only, and is one person's project, begun in August 2026. Nobody here has run it. Its search method is worth reading.

## Others

| App | License | Reads `.zim` files | Notes |
|---|---|---|---|
| kiwix-agent | MIT | Yes | Written in Rust with a plain chat page. Has a small set of test questions worth reusing. |
| AnythingLLM | MIT | No | Uploaded documents only. React. |
| Open WebUI | Its own, branding must stay past 50 users | No | Svelte |
| LibreChat | MIT | Not checked | |
| Jan | Apache 2.0 | Not checked | |
| GPT4All | MIT | Not checked | Last changed May 2025 |
| ChatOllama | Modified Apache, logo must stay | Not checked | Nuxt |
| Nuxt UI chat template | MIT | No | A Vue starting point |

Prepper Disk ($200 to $280, March 2026) sells an offline Wikipedia and guides over Wi-Fi, with no AI mentioned. CrankGPT runs tiny models on a hand-cranked Raspberry Pi 5.

## The link graph is quick enough

Reading a page and its links took about 5 ms on a test copy. For two steps out, see [Link graph](../library/search.md#link-graph).
