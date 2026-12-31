# Vision

One device that answers questions with no internet. It holds a collection of local AI models, an app for talking to them, and a large library they look things up in. A person can also read that library directly.

It is a cyberdeck: a small computer, screen and keyboard built into a Pelican case that one hand can carry. Closed, it is meant to sit until someone needs it, with [a yearly battery check](hardware/battery-safety.md#in-storage).

## Who it is for

Anybody. The person to design for is someone who finds it after a disaster, has never seen it, isn't technical, and needs an answer that keeps someone alive. See [UI-1](decisions/interface.md#ui-1-anybody-can-use-it).

## Why it has a library

A small model makes things up. The library gives it something true to answer from and lets the reader check the source. A first small test backs this up. See [Models](models.md#answers-with-and-without-the-library).

## The three parts

| Part | What it covers | Start at |
|---|---|---|
| Interface | The app: asking, reading, searching | [interface](interface/README.md) |
| Library | What goes on the drive and how it's searched | [library](library/README.md) |
| Hardware | The case and everything in it | [hardware](hardware/README.md) |

## Risks to keep in view

- **Wrong answers can hurt someone.** Nobody has tested a small model on medical or survival questions here. Answers have to show their sources, and the app has to be able to say it doesn't know.
- **A battery fire.** A hand-built lithium pack is the most dangerous part of the build. See [Battery safety](hardware/battery-safety.md).
- **Trusting the EMP lining too much.** It is a precaution, not a guarantee. See [EMP lining](hardware/facts.md#emp-lining).
