# Open questions

Each one waits for Jaiden. **Our pick** is Claude's and decides nothing. Ask one at a time. For the hardware, the order below is the order to ask in.

| Id | Question | Holds up |
|---|---|---|
| [Q-2](#q-2-how-much-of-pretty-wiki-goes-into-the-new-app) | How much of Pretty Wiki goes into the new app? | Setting up the app |
| [Q-4](#q-4-how-to-handle-the-budget) | How to handle the budget? | Any purchase |
| [Q-5](#q-5-where-the-trackpad-goes) | Where does the trackpad go? | The layout inside the case |
| [Q-6](#q-6-how-much-solar) | How much solar? | Which panel |
| [Q-7](#q-7-buy-a-2-tb-drive) | Buy a 2 TB drive? | Loading the rest of the library |
| [Q-8](#q-8-keep-the-four-bundles-with-no-stated-source) | Keep the four bundles with no stated source? | Nothing |
| [Q-9](#q-9-which-license-for-this-repo) | Which license for this repo? | Anyone else legally using the code |

## Q-2 How much of Pretty Wiki goes into the new app

It is a new app ([PRD-7](decisions/product.md#prd-7-one-new-app-that-combines-everything)) that uses the wiki work "in some manner". Pretty Wiki is Jaiden's existing app for reading an offline Wikipedia. See [what it has](interface/software-compared.md#pretty-wiki).

1. **Copy the useful parts:** the article view, link previews, sidebar and header go into the new app, which then stands on its own.
2. **Share them:** both apps use one package, so a fix reaches both. More to set up and keep in step.
3. **Take only ideas:** write the reading view fresh.

**Our pick:** start the reader, sidebar and Command K search from Pretty Wiki's, and leave Pretty Wiki a separate app. Answering questions is a different part, see [P-22](proposals.md#p-22-the-parts-underneath).

## Q-4 How to handle the budget

As designed, the parts come to about $2,300, some $800 over [$1,500](decisions/hardware.md#hw-1-a-budget-of-about-1500).

1. **Build in stages:** about $950 to start, with a Mac Jaiden owns standing in. The new Mac, solar panel and library drive come later. Until the drive goes in, there's no room for Wikipedia with pictures.
2. **Use a Mac mini Jaiden already has:** about $1,400 for everything, and that Mac then lives in the case.
3. **Raise the budget:** everything at once.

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

The planned library needs 1,019 GiB (1.09 TB) with its index files. 1 TB is too small, and 2 TB leaves about 825 GiB free. AI models aren't counted. A 2 TB Kingston XS1000 was $349.50 on 2026-12-31 ([Parts and prices](hardware/parts.md)). Whether to buy it now or later depends on [Q-4](#q-4-how-to-handle-the-budget).

**Our pick:** 2 TB. Buying it is Jaiden's call.

## Q-8 Keep the four bundles with no stated source

The medicine, water, food and post-disaster bundles (Kiwix's `zimgit` files, 0.8 GiB) are on the Mac. They record no source or license.

Opened on 2026-12-31: 144 PDFs, many of them in two bundles at once.

- **In-print books are in there.** The SAS Survival Handbook, whose file is named after a download site, the SAS Self-Defense Handbook, and Foxfire One, Two and Three. All are in the post-disaster bundle.
- **US government manuals:** Army and Marine Corps first aid, survival and wilderness medicine, Emergency War Surgery, the USDA canning guide and FEMA guides. [Field guides](decisions/library.md#lib-8-field-guides-go-on-the-new-drive) and [more medicine](decisions/library.md#lib-9-more-medicine-goes-on-the-new-drive) already bring some of these from their own publishers.
- **Hard to replace:** Where There Is No Doctor, Where There Is No Dentist and A Book for Midwives, from Hesperian. They are written for people with no doctor. Their terms for copying haven't been read.
- **Not reliable:** a guide to tongue diagnosis in Chinese medicine sits beside the medical books, and the search would treat it as a medical reference.

1. **Keep them.**
2. **Leave them out:** other sources cover much of the same ground.
3. **Rebuild them:** keep the government manuals and whatever else allows copying, and drop the rest.

**Our pick:** rebuild them, after reading Hesperian's terms. Until then they are left out of every total.

## Q-9 Which license for this repo

The project is [open source](decisions/product.md#prd-10-it-is-open-source), but there is no license yet. Until there is, others can read the code and have no legal right to reuse it. `library-search` has none either.

What bears on it: `library-search` and two of the Python tools use libzim, which is GPL version 3. An app shared together with it has to be shared under terms that fit the GPL. Jaiden [may sell a deck](decisions/product.md#prd-3-selling-it-is-a-maybe).

1. **GPL-3.0:** fits libzim with nothing to work around. Anyone, Jaiden included, can sell decks, and has to offer buyers the source. Others who share a changed version have to share its source too.
2. **AGPL-3.0:** the same, and it also covers someone running a changed version as a website. This app runs on the deck itself, so that adds little.
3. **MIT or Apache-2.0:** others can do almost anything with our own code, including in closed products. The app as shipped with libzim still has to follow the GPL, which is easy to miss.

**Our pick:** GPL-3.0, for both repos. The plans and guides could use CC BY-SA 4.0. This isn't legal advice.

## Floated, not asked

- **Maps as their own project.** Jaiden wondered about it on 2026-12-31. For now they stay with the reference material.
- **Our own design system.** Jaiden is open to it. Claude thinks a ready-made one is good enough. See [UI-27](decisions/interface.md#ui-27-if-we-make-a-design-system-it-is-its-own-project).

## Answered

Ids that are no longer open, so they aren't used again. Write each as `- **Q-1**, what it asked: where the answer went.`

- **Q-1**, which chat sample to build on: Nuxt UI, [UI-28](decisions/interface.md#ui-28-nuxt-ui-made-to-feel-like-swiftui).
- **Q-3**, how to power the computer: a small inverter, [HW-13](decisions/hardware.md#hw-13-a-small-inverter-powers-the-mac-mini).
- **Q-10**, whether `library-search` should stay private: it is public.
- **Q-11**, what to do about wikiHow: it counts as available, [LIB-13](decisions/library.md#lib-13-wikihow-counts-as-available).
