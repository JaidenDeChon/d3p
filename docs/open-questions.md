# Open questions

Each one waits for Jaiden. **Our pick** is Claude's and decides nothing. Ask one at a time. For the hardware, the order below is the order to ask in.

| Id | Question | Holds up |
|---|---|---|
| [Q-1](#q-1-which-chat-sample-to-build-on) | Which chat sample to build on? | The screens, then the app |
| [Q-2](#q-2-how-much-of-pretty-wiki-goes-into-the-new-app) | How much of Pretty Wiki goes into the new app? | Setting up the app |
| [Q-3](#q-3-how-to-power-the-computer) | How to power the computer? | Which computer, battery size, budget |
| [Q-4](#q-4-how-to-handle-the-budget) | How to handle the budget? | Any purchase |
| [Q-5](#q-5-where-the-trackpad-goes) | Where does the trackpad go? | The layout inside the case |
| [Q-6](#q-6-how-much-solar) | How much solar? | Which panel |
| [Q-7](#q-7-buy-a-2-tb-drive) | Buy a 2 TB drive? | Loading the rest of the library |
| [Q-8](#q-8-keep-the-four-bundles-with-no-stated-source) | Keep the four bundles with no stated source? | Nothing |
| [Q-9](#q-9-which-license-for-this-repo) | Which license for this repo? | Anyone else legally using the code |
| [Q-11](#q-11-what-to-do-about-wikihow) | What to do about wikiHow? | Nothing |

## Q-1 Which chat sample to build on

The same chat was made four ways in [`ui-samples/`](../ui-samples/README.md).

1. **shadcn-vue:** easy to restyle, and its parts live in our own code. Its search box needed its matching replaced.
2. **From scratch:** the cleanest and smallest. Every part is ours to maintain.
3. **Nuxt UI:** the most ready-made chat and search parts. The largest file, and it hides answer buttons until the mouse is over them.
4. **Konsta UI:** the closest to Apple's glass with no work. Made for phones, and its pop-up lacked keyboard and screen reader support.

**Our pick:** shadcn-vue with our own clean glass look. More in [Design system](interface/design-system.md).

## Q-2 How much of Pretty Wiki goes into the new app

It is a new app ([PRD-7](decisions/product.md#prd-7-one-new-app-that-combines-everything)) that uses the wiki work "in some manner". Pretty Wiki is Jaiden's existing app for reading an offline Wikipedia. See [what it has](interface/software-compared.md#pretty-wiki).

1. **Copy the useful parts:** the article view, link previews, sidebar and header go into the new app, which then stands on its own.
2. **Share them:** both apps use one package, so a fix reaches both. More to set up and keep in step.
3. **Take only ideas:** write the reading view fresh.

**Our pick:** start the reader, sidebar and Command K search from Pretty Wiki's, and leave Pretty Wiki a separate app. Answering questions is a different part, see [P-22](proposals.md#p-22-the-parts-underneath).

## Q-3 How to power the computer

A new Mac mini is $899 and only takes wall power.

1. **Small inverter:** the Mac stays unmodified. About 4.4 hours of nonstop answers (estimate). No inverter that fits the space has been found yet.
2. **Mac converted to 12 volts:** about 5 hours (estimate). It voids the warranty, and the one conversion service found is sold out.
3. **USB-C mini PC instead:** runs straight from the battery and answers more slowly. About $1,255 with 1 TB of storage inside, against about $975 for the Mac and an inverter with 256 GB.

**Our pick:** the inverter. More in [The computer](hardware/facts.md#the-computer).

## Q-4 How to handle the budget

As designed, the parts come to about $2,240, some $740 over [$1,500](decisions/hardware.md#hw-1-a-budget-of-about-1500). The real figure is higher, because that total has a 1 TB drive in it and [the library needs 2 TB](library/README.md#which-drive-it-needs).

1. **Raise the budget.**
2. **Build in stages:** leave the solar panel and library drive for later. The first stage is about $1,850. A used M4 Mac mini takes off roughly another $200.
3. **Trim the design.**

**Our pick:** stages. More in [Parts and prices](hardware/parts.md).

## Q-5 Where the trackpad goes

A 65% keyboard leaves about 2 inches beside it in the Pelican 1450.

1. **Beside it, tiny:** a 40 mm trackpad.
2. **Below the keyboard:** a normal one, and the case stays the same.
3. **Beside it, in a bigger case:** the Pelican 1500, $199.95, leaves about 4 inches.

Whether a normal trackpad fits below the keyboard hasn't been measured yet.

**Our pick:** below the keyboard. More in [Fit](hardware/facts.md#fit-in-the-pelican-1450).

## Q-6 How much solar

One 100-watt panel fills the battery in a day but can't run the deck day and night.

1. **One panel:** charge by day, use at night.
2. **Three or four panels:** about 340 watts would run it around the clock in winter (estimate).

**Our pick:** one panel. More in [Solar](hardware/facts.md#battery-life-and-solar).

## Q-7 Buy a 2 TB drive

The planned library needs 975 GiB (1.05 TB) with its index files. 1 TB is too small, and 2 TB leaves about 869 GiB free. AI models aren't counted. No 2 TB drive has been picked or priced.

**Our pick:** 2 TB. Buying it is Jaiden's call.

## Q-8 Keep the four bundles with no stated source

The medicine, water, food and post-disaster bundles (Kiwix's `zimgit` files, 0.8 GiB) are part of the Mac's download. They record no source or license. A public review on GitHub (snug-harbor, issue 73) says bundles of this kind hold in-print books, among them the SAS Survival Handbook and Foxfire. **That is unconfirmed**, and nobody here has opened them to check.

1. **Keep them.**
2. **Leave them out:** other sources cover much of the same ground.
3. **Look inside first,** then decide.

**Our pick:** look inside first. Until then they are left out of every total.

## Q-9 Which license for this repo

The project is [open source](decisions/product.md#prd-10-it-is-open-source), but there is no license yet. Until there is, others can read the code and have no legal right to reuse it. `library-search` has none either.

What bears on it: `library-search` and two of the Python tools use libzim, which is GPL version 3. An app shared together with it has to be shared under terms that fit the GPL. Jaiden [may sell a deck](decisions/product.md#prd-3-selling-it-is-a-maybe).

1. **GPL-3.0:** fits libzim with nothing to work around. Anyone, Jaiden included, can sell decks, and has to offer buyers the source. Others who share a changed version have to share its source too.
2. **AGPL-3.0:** the same, and it also covers someone running a changed version as a website. This app runs on the deck itself, so that adds little.
3. **MIT or Apache-2.0:** others can do almost anything with our own code, including in closed products. The app as shipped with libzim still has to follow the GPL, which is easy to miss.

**Our pick:** GPL-3.0, for both repos. The plans and guides could use CC BY-SA 4.0. This isn't legal advice.

## Q-11 What to do about wikiHow

Jaiden wanted it once there's a bigger drive ([LIB-6](decisions/library.md#lib-6-wikihow-waits-for-the-new-drive)). [No permitted offline copy exists](library/README.md#left-out).

1. **Leave it out:** other sources cover some of the same ground.
2. **Ask wikiHow for permission.**

**Our pick:** leave it out.

## Floated, not asked

- **Maps as their own project.** Jaiden wondered about it on 2026-12-31. For now they stay with the reference material.
- **Our own design system.** Jaiden is open to it. Claude thinks a ready-made one is good enough. See [UI-27](decisions/interface.md#ui-27-if-we-make-a-design-system-it-is-its-own-project).

## Answered

Ids that are no longer open, so they aren't used again. Write each as `- **Q-1**, what it asked: where the answer went.`

- **Q-10**, whether `library-search` should stay private: it is public.
