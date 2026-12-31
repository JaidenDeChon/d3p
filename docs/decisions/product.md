# Product decisions

## PRD-1 Models, chat and library on one device

A collection of local AI models, an interface for chatting with them, and a large library for them to use, all on one device.

- **Basis:** Jaiden's idea

> "a massive or relatively massive library of reference material for the AI to use [...] as helpful as possible for the end user"

## PRD-2 It is a cyberdeck in a Pelican case

With EMP protection and shock absorption.

- **Basis:** Jaiden's idea

> "I'm picturing a cyber deck inside of a Pelican case that's been [...] outfitted with EMP protective material and so on, shock absorption and such."

## PRD-3 Selling it is a maybe

Not a plan and not ruled out. Note whether each part, model and source could go in a sold deck, but leave nothing out of this one because of it. Those notes are in [if-sold.md](../if-sold.md). Jaiden has answered this, so don't ask again.

- **Basis:** Jaiden's words. Leaving nothing out because of it is Claude's reading of them.

> "I don't know. I might end up selling it if I can dial in an awesome and reproducible design, but I think it's going to be a lot of effort."

## PRD-4 Three parts of work

The interface, the reference material and the physical build are separate projects, named `ui`, `reference-material` and `physical-build`.

- **Basis:** Jaiden's idea. The names are Claude's.

## PRD-5 Names are kebab-case

Channel and project names follow the ones Jaiden already has.

- **Basis:** Jaiden's idea

## PRD-6 Jaiden designs the build, Claude assists

No build is designed ahead of Jaiden. Claude checks what's possible and brings facts and options.

- **Basis:** Jaiden's words, about the physical build

> "I'm trying to be part of this process. [...] I'm driving. I need you to assist."

## PRD-7 One new app that combines everything

The app is new, not an addition to Pretty Wiki. It brings together the models and their chats, Wikipedia and the rest of the library, and uses the wiki work in some way. How much is [Q-2](../open-questions.md#q-2-how-much-of-pretty-wiki-goes-into-the-new-app).

- **Basis:** Jaiden's words, later the same day than the interface decisions

> "We'll consume the wiki stuff in some manner but I'm going to be putting together a new app altogether for combining everything - the models and their chats, wikipedia, and the referential material"

## PRD-8 The library search is a submodule here

`library-search/` holds the search work that goes beyond what Pretty Wiki has. It is a building block the new app can use, not a promise that it will.

- **Basis:** Jaiden's idea

> "custom pretty-wiki work pushed to this repo as a submodule for our new UI here to potentially benefit from"

## PRD-9 This repo holds the plans, and the new UI

All plans and answers live here in a form Claude can find, understand and change. The new UI is built here too. The next step is making tasks in a project tied to this repo.

- **Basis:** Jaiden's idea. "Our new UI here" is in the quote above.

## PRD-10 It is open source

Nothing in it is sensitive or private. Which license is still open, see [Q-9](../open-questions.md#q-9-which-license-for-this-repo).

- **Basis:** Jaiden's words

> "There's nothing sensitive or private about this project; it's open-source."

## PRD-11 Planning files can go once they stop mattering

- **Basis:** Jaiden's idea

> "We can delete the things we're adding here as they become irrelevant"
