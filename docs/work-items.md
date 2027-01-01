# Work items

Claude's breakdown of the work, for making tasks from. **It is a proposal.** Jaiden decides what becomes a task and in what order.

Each item says what it waits on. "Nothing" means it can start now.

## Interface

### W-2 Look at the app in a real browser

It has only been checked by script. Look at the glass and blur, the light on a pressed button, every theme, the simple look, 200% text, small screens and reading aloud.

- **Waits on:** nothing
- **Done when:** each has been seen, and problems are fixed or listed

### W-4 Ask, answer and show sources

Built, and tested with a stand-in for the model. What's left is a real one, and [diagrams](decisions/interface.md#ui-6-it-can-make-diagrams).

- **Waits on:** a computer that can run a model
- **Done when:** a question gets an answer, each source opens at the passage, and a question the library can't answer says so

### W-5 Read, browse and search the library

Built for every collection: shelves, titles by letter, one search, and pages cleaned for reading. PDFs open in the browser's own reader. PhET simulations say they can't be shown yet. What's left is trying each real collection, and giving each shelf [a page that fits it](decisions/interface.md#ui-35-each-shelfs-page-fits-what-is-on-it).

- **Waits on:** a computer that has the files
- **Done when:** every kind of file in the library opens, or is marked as not readable, and one search covers them all

### W-6 Link graph

One and two steps out are built, read from the open page's own links. Links that lead to it from other pages need the link index.

- **Waits on:** W-11
- **Done when:** one and two steps out draw quickly on the full Wikipedia

### W-7 The terminal, and private chats

Profiles, PINs, favorites, themes and the footer are built. The terminal is left out until it can't be used to get around a PIN, and a locked person's chats aren't encrypted yet ([P-10](proposals.md#p-10-the-terminal-cant-get-around-a-pin)).

- **Waits on:** Jaiden's answer to P-10
- **Done when:** each matches its decision, and the PIN and terminal don't undo each other

## Models

### W-8 Test small models on library passages

Medical and survival questions above all, and questions the library can't answer.

- **Waits on:** nothing for a first round. The final test needs the deck's own computer.
- **Done when:** each candidate has a score, a speed and a list of its mistakes in [models.md](models.md)

## Library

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

- **Waits on:** W-20, and Jaiden

### W-19 Check prices again, then buy

- **Waits on:** Jaiden's yes to each purchase

### W-20 Measure the inverter

Its maker publishes no size, and older units shut off too early for a full pack. Check both on [the real one](hardware/facts.md#the-inverter) before the battery is built, because its size decides the battery's shape.

- **Waits on:** buying it, which needs Jaiden's yes
- **Done when:** the size, the 17-volt limit on the label and the space its vents need are written down

## Finished

Ids that are done, so they aren't used again. Write each as `- **W-1**, what it was: where the result is.`

- **W-1**, finish the screens: approved, [UI-30](decisions/interface.md#ui-30-the-look-is-approved).
- **W-3**, set up the app: [`app/`](../app/README.md).
- **W-16**, find an inverter that fits: [The inverter](hardware/facts.md#the-inverter).
- **W-17**, price a 2 TB drive and redo the total: [Parts and prices](hardware/parts.md).
- **W-21**, note which Mac it is: an M4 with 16 GB, [The computer](hardware/facts.md#the-computer).
