# Work items

Claude's breakdown of the work, for making tasks from. **It is a proposal.** Jaiden decides what becomes a task and in what order.

Each item says what it waits on. "Nothing" means it can start now.

## Interface

### W-1 Finish the screens

Draw every screen on Nuxt UI with the SwiftUI feel ([UI-28](decisions/interface.md#ui-28-nuxt-ui-made-to-feel-like-swiftui)): ask, answer, article, library, search, link graph, favorites, profiles, themes, terminal and settings. Rough drafts exist outside this repo and don't match the latest decisions.

- **Waits on:** nothing
- **Done when:** the screens match [the decisions](decisions/interface.md) and Jaiden approves them

### W-2 Look at the samples in a real browser

Dark themes, the simple look, 200% text, small screens and reading aloud have only been checked by script.

- **Waits on:** nothing
- **Done when:** each has been seen, and problems are fixed or listed

### W-3 Set up the app

- **Waits on:** W-1, [Q-2](open-questions.md#q-2-how-much-of-pretty-wiki-goes-into-the-new-app)
- **Done when:** it opens full screen, offline, with the sidebar and ask box

### W-4 Ask, answer and show sources

Connect the app to a local model and to `library-search`.

- **Waits on:** W-3
- **Done when:** a question gets an answer, each source opens at the passage, and a question the library can't answer says so

### W-5 Read, browse and search the library

`library-search` only gives a page to open for Wikipedia sources so far. The other collections need links too.

- **Waits on:** W-3
- **Done when:** every kind of file in the library opens, or is marked as not readable, and one search covers them all

### W-6 Link graph

- **Waits on:** W-5, W-11
- **Done when:** one and two steps out draw quickly on the full Wikipedia

### W-7 Profiles, favorites, themes, footer and terminal

- **Waits on:** W-3
- **Done when:** each matches its decision, and the PIN and terminal don't undo each other

## Models

### W-8 Test small models on library passages

Medical and survival questions above all, and questions the library can't answer.

- **Waits on:** nothing for a first round. The final test needs the deck's own computer.
- **Done when:** each candidate has a score, a speed and a list of its mistakes in [models.md](models.md)

## Library

### W-9 Check each finished collection

Make sure each one returns readable text. LibreTexts looked empty until it had its own reader.

- **Waits on:** the Mac's download. 23 of 30 were in when last read on 2026-12-31.
- **Done when:** every collection is listed as readable, or as browse only

### W-10 Turn the K-12 sources into library files

Most are PDFs or packages the search can't read yet. See [K-12](library/k-12.md). [wikiHow](library/README.md#wikihow) needs converting too.

- **Waits on:** nothing
- **Done when:** a tool in `library-tools/` packs them into `.zim` files, tested on one source

### W-11 Try the link index on real files

It has run on a 483-page sample and an imitation of LibreTexts.

- **Waits on:** nothing, on a computer that has the files
- **Done when:** it has run on full Wikipedia and one LibreTexts file, with the time and size written down

### W-12 Try the studies builder on its real sources

Searching PubMed Central by topic and reading arXiv's feed have not run against the real services.

- **Waits on:** nothing, on an open internet connection
- **Done when:** a small shelf from each source is built and searchable

### W-13 Make the shelves agree

`library-tools/sources.csv` and `library-search` group the library differently. See [Shelves](library/README.md#shelves).

- **Waits on:** nothing
- **Done when:** one list of shelves is used by both and by the app

### W-14 Load the new drive

- **Waits on:** [Q-7](open-questions.md#q-7-buy-a-2-tb-drive)
- **Done when:** everything is on it in order, with checksums passed

### W-15 Work out offline maps

Pick something that shows the map file inside a web app. Say whether it can search for a place and give directions, since a map file alone can't.

- **Waits on:** nothing for the research
- **Done when:** there is a tested way to open a small map offline

## Hardware

### W-18 Design the inside of the case

Jaiden leads this one ([PRD-6](decisions/product.md#prd-6-jaiden-designs-the-build-claude-assists)).

- **Waits on:** W-20, [Q-5](open-questions.md#q-5-where-the-trackpad-goes), and Jaiden

### W-19 Check prices again, then buy

- **Waits on:** [Q-4](open-questions.md#q-4-how-to-handle-the-budget), and Jaiden's yes to each purchase

### W-20 Check the inverter in place

Its data sheet leaves some things unsettled for [this spot](hardware/facts.md#the-inverter). The drawing shows 5 cm of clearance for air, and there isn't that much to spare behind the Mac. It also reads anything over 15.5 volts as a fault, though it accepts 16.5.

- **Waits on:** nothing for reading the installation manual
- **Done when:** the clearance, box size, highest safe charge voltage and idle use are known, and the battery life is worked out again

## Finished

Ids that are done, so they aren't used again. Write each as `- **W-1**, what it was: where the result is.`

- **W-16**, find an inverter that fits: [The inverter](hardware/facts.md#the-inverter).
- **W-17**, price a 2 TB drive and redo the total: [Parts and prices](hardware/parts.md).
