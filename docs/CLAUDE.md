# Editing these docs

Each fact has one home. Link to it instead of repeating it.

| Kind | Home | Id |
|---|---|---|
| Jaiden decided it | `decisions/` | `PRD-`, `UI-`, `LIB-`, `HW-` |
| Claude suggests it | `proposals.md` | `P-` |
| It waits for Jaiden's answer | `open-questions.md` | `Q-` |
| It is work to do | `work-items.md` | `W-` |
| It is a fact, a measurement or research | the topic's own page | none |

- Never reuse or renumber an id. Other files point to them.
- A decision needs Jaiden's own words behind it. Its **Basis** line says whether they were Jaiden's idea or a yes to a suggestion.
- Quotes come from speech, so a word may be misheard. Never tidy a quote's meaning. `[...]` marks a cut.
- Mark an estimate as an estimate, and an unconfirmed claim as unconfirmed. Give the date and the source.
- Dates are written like 2026-12-31.
- Run `python3 scripts/check-docs.py` from the repo root after editing.
