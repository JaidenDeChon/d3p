# Interface

The app: a full-screen web app in Vue for asking questions, reading the library and searching both.

**Status, 2026-12-31:** the look is approved ([UI-30](../decisions/interface.md#ui-30-the-look-is-approved)) and the first version of the app is in [`app/`](../../app/README.md).

**What works:** asking with sources, reading, one search, shelves and collections, linked pages, favorites with folders, kept chats, people with PINs, six themes, text size and the simple look.

**What doesn't yet:** the terminal, diagrams in answers, offline maps, PhET simulations, and a page layout of its own for each shelf ([UI-35](../decisions/interface.md#ui-35-each-shelfs-page-fits-what-is-on-it)).

**What hasn't been checked:** it has only run on a tiny test library and a 100-page Wikipedia, with a stand-in for the model. It hasn't been seen in a real browser.

| Page | What's in it |
|---|---|
| [Interface decisions](../decisions/interface.md) | What Jaiden decided |
| [Interface proposals](../proposals.md#interface) | What Claude suggested on top |
| [The look](look.md) | Where the glass, light and movement come from |
| [Design system](design-system.md) | BuilderKit, Apple's guidelines, and the four samples compared |
| [Software compared](software-compared.md) | Pretty Wiki, and other offline AI apps |
| [Models](../models.md) | What runs behind it |
| [`ui-samples/`](../../ui-samples/README.md) | The samples' code |

## What the screens have to cover

A reading aid. The decisions behind each part are linked.

- **Home:** the ask box and quick starts ([UI-4](../decisions/interface.md#ui-4-a-sidebar-and-an-ask-box-that-is-ready), [UI-22](../decisions/interface.md#ui-22-quick-starts-on-the-home-screen))
- **Answer:** sources, diagrams, quick replies, copy, play ([UI-7](../decisions/interface.md#ui-7-answers-show-their-sources), [UI-6](../decisions/interface.md#ui-6-it-can-make-diagrams), [UI-26](../decisions/interface.md#ui-26-quick-replies-copy-and-play-under-the-newest-answer))
- **Library:** shelves, one search, reading, link graph ([UI-13](../decisions/interface.md#ui-13-people-can-read-the-whole-library-themselves) to [UI-15](../decisions/interface.md#ui-15-one-search-and-shelves))
- **Search:** Command K ([UI-12](../decisions/interface.md#ui-12-a-dynamic-search))
- **Around it all:** sidebar, favorites, profiles, footer, terminal, themes ([UI-16](../decisions/interface.md#ui-16-favorites-with-folders-and-past-chats) to [UI-21](../decisions/interface.md#ui-21-a-terminal-for-advanced-users))
- **Everywhere:** few words, a glow and bounce on everything you can press ([UI-29](../decisions/interface.md#ui-29-everything-you-can-press-glows-and-sinks)), and usable by anybody ([UI-8](../decisions/interface.md#ui-8-as-few-words-as-possible), [UI-23](../decisions/interface.md#ui-23-accessibility-is-a-main-focus))
