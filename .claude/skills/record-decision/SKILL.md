---
name: record-decision
description: Records or changes a project decision in docs/. Use when Jaiden answers an open question, accepts or rejects a proposal, changes their mind about an earlier decision, or settles something new.
---

# Record a decision

1. **Check that it is one.** It needs Jaiden's own words, said about this. A summary, a silence, or a yes to something else is not enough. If it isn't clear, ask.
2. **Find what it touches.** Search `docs/` for the topic and for the ids of related entries.
3. **Write it** in the right file under `docs/decisions/`, with the next free number. Follow the format in `docs/decisions/README.md`.
4. **Clear the old entry.**
   - An answered question: delete it from `docs/open-questions.md`, and add its id and where the answer went to the "Answered" list there.
   - An accepted proposal: delete it from `docs/proposals.md` and add its id and the new decision to the "Accepted" list there. A rejected one moves to that file's "Turned down" section with the date.
   - A changed decision: keep the old heading and id, replace its text with `Replaced by <new id> on <date>`, and write the new one.
5. **Fix what depended on it.** Update the topic page, any list or count that included it, and the "Waits on" lines in `docs/work-items.md`.
6. **Check** with `python3 scripts/check-docs.py`, then search `docs/` for the old id to be sure nothing still treats it as open.
