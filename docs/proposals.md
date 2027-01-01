# Proposals

Claude's suggestions. **None of these is decided.** Jaiden can accept, change or turn down any of them. When that happens, use the `record-decision` skill.

Bigger choices, with options to pick from, are in [open-questions.md](open-questions.md).

## Interface

The app's first version is built with P-1 to P-3, P-5 to P-7, P-9, P-12 and P-25, so there is something to judge. They are still proposals.

### P-1 A person can still choose the model

The app picks by default ([UI-5](decisions/interface.md#ui-5-automatic-model-choosing)), and someone who wants another can switch.

### P-2 The screen shows the search, then the sources, then the answer

Reading the passages is the slow part, about 20 seconds for each search on the Mac it was tried on. So the reader sees what is being looked up, then can open the sources before the answer is finished.

### P-3 The app says when the library has nothing

It guesses only if asked to, and says that it's guessing. An answer that cites no source says so.

### P-4 Reading aloud works with no internet

It uses a voice stored on the computer. macOS has one built in. On Linux one has to be installed.

### P-5 Six quick starts

Water, First aid, Food, Fire, Shelter and Repair.

### P-6 The graph shows about 24 pages at a time

A long article can hold more than a thousand links. The link index tool draws up to 150 pages unless told otherwise, so the app would ask it for fewer.

### P-7 Search results are grouped

Pages, favorites and past chats, with a preview beside them and shelves to narrow by.

### P-8 Urgent help comes first in search

When several pages match equally well: urgent help, then practical shelves, then background reading.

### P-9 A Guest profile always opens

So a locked profile never keeps someone from the library or the ask box.

### P-10 The terminal can't get around a PIN

An open terminal would let anyone read past [a PIN](decisions/interface.md#ui-18-a-profile-can-be-open-or-use-a-pin).

- The terminal opens as a limited user that can't read other profiles' chats and favorites.
- Full access asks for an owner password, set when the deck is first set up.
- A locked profile's chats and favorites are encrypted.
- Setup says plainly that a short PIN keeps out a curious person, not someone skilled who has the drive.

### P-11 The footer holds a few controls too

The clock, and buttons for text size, themes, terminal and settings.

### P-12 Accessibility rules

- Color never carries meaning alone. A warning also has a symbol and words.
- Every icon has a visible label, or a spoken one where space is tight.
- Everything works from the keyboard, with a clear outline on what's selected.
- Screen readers can use every page, and diagrams have a written description.
- Text grows to twice its size without being cut off.
- Buttons are at least 44 pixels tall.
- Text contrast is at least 4.5 to 1 in every theme, and 7 to 1 in the high contrast ones.
- Words are short and plain.
- Motion stops when the computer is set to reduce it.

### P-25 Every source says what kind it is

A reference book, an encyclopedia or a community answer. `library-search` already tells them apart.

## Library

### P-13 The K-12 sources count as in

Jaiden asked for school material for every grade ([LIB-12](decisions/library.md#lib-12-school-material-for-every-grade)) but hasn't gone through [the sources found](library/k-12.md).

### P-14 Everyday living goes on the new drive

With the rest of the additions, because Jaiden didn't say which drive. Sustainability Q&A comes along with it.

### P-15 Khan Academy is the full file

168 GiB, because it stays in the one search. A newer version is 67.5 GB but opens in a separate app, Kolibri.

### P-16 The loading order between maps and Survivor Library

Jaiden set the first and the last. [The rest of the order](library/README.md#on-the-new-drive-in-this-order) is ours.

### P-17 Search by keywords first, by meaning later

See [Search](library/search.md). An index that searches by meaning can be added for the practical shelves.

### P-18 Rank sources by how far to trust them

Reviewed references and textbooks first, then encyclopedias, then question-and-answer sites. Novels are left out of factual answers unless asked for. `library-search` already works this way, but nobody has asked Jaiden about it.

### P-24 All of Project Gutenberg is the book library

184 GiB. Jaiden asked for a giant library of books with classics in it ([LIB-2](decisions/library.md#lib-2-what-it-must-have)) and didn't name one. Project Gutenberg is Claude's guess at the one meant.

## Hardware

### P-19 Fit both a USB-C and a 12-volt input, inside the case

USB-C alone would waste most of the solar panel's power. A socket through the shell would let an EMP in.

### P-20 A ready-made battery instead of a hand-built one

It's the safest choice, but the one looked at runs about 3.2 hours of nonstop answers, short of the 4 to 6 in [HW-3](decisions/hardware.md#hw-3-four-to-six-hours-on-battery). Jaiden's design calls for [a pack built from 18650 cells](decisions/hardware.md#hw-4-the-battery-is-built-into-the-case-from-18650-cells). See [the comparison](hardware/battery-safety.md#the-ready-made-one).

### P-21 The deck can run without its battery

Wire the 12-volt input so a dead pack doesn't stop it.

## Building the app

The first version uses both of these. They are still proposals, and can be changed.

### P-22 The parts underneath

llama.cpp runs the models. `library-search` finds the passages, numbers the sources and feeds the model, so the app doesn't need a second search for answers. Start at its [`tools.mjs`](https://github.com/JaidenDeChon/d3p-library-search/blob/main/tools.mjs), as its README says. Nothing in the app depends on one operating system, because the computer isn't settled.

### P-23 The app goes in a folder named app/

Beside `library-search/`.

## Accepted

Nothing yet.

## Turned down

Nothing yet.
