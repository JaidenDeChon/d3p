# Models

No model has been chosen. Which ones fit depends on [the computer](hardware/facts.md#the-computer), an M4 Mac mini with 16 GB of memory. Everything else running on it shares that memory, so a model has to leave room.

Everything here was read or run on 2026-12-31.

## Answers with and without the library

A local model answered 12 factual questions from memory and again with the library: 4 right, then all 12. It turned down three of three made-up topics both ways. **The [`library-search` README](https://github.com/JaidenDeChon/d3p-library-search#things-to-know) is the home for this test,** with the model, computer and reading speed.

Of the 8 it missed from memory, 5 were wrong answers and 3 were "don't know". An answer with the library took one to two minutes, mostly spent reading passages.

This was a small test, run once, on topics Wikipedia covers. It says nothing yet about medical or survival questions, or about the deck's own model.

## Small models

All are Apache 2.0. Speeds are from localaiscout.com (December 2026) on a Raspberry Pi 5. Memory for the conversation comes on top.

| Model | Memory to load | Tokens a second on a Pi 5 |
|---|---|---|
| Qwen3.5 2B | 1.3 GB | 7.3 to 7.8 |
| Gemma 4 E2B | 2.9 GB | 7.7 |
| Qwen3.5 4B | 2.7 GB | 3.2 |
| Gemma 4 E4B | 4.5 GB | 3.6, and too big for an 8 GB board to run smoothly |
| Gemma 4 12B | 6.7 GB | none found |

A Pi reads passages at 24 to 99 tokens a second. That is why [sources should show first](proposals.md#p-2-the-screen-shows-the-search-then-the-sources-then-the-answer).

## On the computers looked at

From published tests by reviewers. Which page each came from wasn't written down, except the Ryzen one (msf.github.io), so look them up again before relying on them.

| Computer | Model | Tokens a second |
|---|---|---|
| Mac mini, 16 GB, one published test | an 8B model | 27 |
| | a 14B model | 15 |
| | gpt-oss-20b | 50, falling to 23 in a longer chat |
| | a 30B model | wouldn't run |
| Ryzen AI 9 HX 370, in a laptop | gpt-oss-20b | about 23 |
| Raspberry Pi with an AI board | a 3B model | under 3 |

The test above ran a 27B model on a 16 GB Mac, while a 30B one here wouldn't run. Our guess is that how far a model is compressed matters as much as its size.
