# The app

Ask the local AI, and read and search the whole offline library. It runs in a browser on the computer it is installed on, and never goes online.

## Start it

Needs Node 22.18 or newer, and the library search's own packages, which it opens the library files with.

```sh
git submodule update --init
(cd library-search && bun install)
cd app
npm install
LIBRARY_DIRS=/path/to/library npm start
```

Then open <http://localhost:4320>. For answers, also run a model with a llama.cpp server on port 8080. Without one, a question shows where to read instead.

| Setting | What it is | When left out |
|---|---|---|
| `LIBRARY_DIRS` | Folders with `.zim` files, separated by colons | no library |
| `MODEL_URL` | Where the model answers | `http://127.0.0.1:8080` |
| `DATA_DIR` | Where people, chats and favorites are kept | `app/data` |
| `PORT` | The app's own port | 4320 |

To work on it, run `npm run serve:watch` and `npm run dev` side by side, and open the address `dev` prints.

To look at it without a library or a model, run `npm run build && npm run sample`. It opens on a small made-up library, and the model's answers are scripted.

## Where things are

| Folder | What's in it |
|---|---|
| `server/` | Opens the library, talks to the model, and keeps each person's things. Start at `app.ts`. |
| `shared/` | The types both sides use, and how an answer's text is read |
| `src/` | The screens. `deck.ts` holds where the person is, `talk.ts` the open chat, `press.ts` the glow and the bounce. |
| `src/styles/` | `tokens.css` has the six themes, `depth.css` the glass and light, `deck.css` the layout |
| `tests/` | Runs the whole app on a tiny library and a stand-in model |
| `tests/sample/` | A made-up library and a scripted model, for looking at the app without the real ones |

## Check it

```sh
npm run types
npm test
npm run icons    # after using a new icon, so it is packed in
```

The tests press everything in a browser without a screen, which can't judge how things look. They also scan each screen for accessibility problems, and fail if something you can press doesn't glow and sink.

Pictures of the main screens are taken on GitHub for each pull request that changes the app, and put in its description. To add a screen, give it a name in `tests/sample/screens.js` and a route in `.github/ui-screenshots.json`.

## Good to know

- Only a browser on this computer can use it. Other sites and other computers are refused.
- PINs are kept scrambled, and five wrong ones in a row mean a wait. Chats aren't encrypted, so someone who can read the disk can read them. See [P-10](../docs/proposals.md#p-10-the-terminal-cant-get-around-a-pin).
- Library pages are cleaned before they are shown. No script in one runs, and no picture loads from the internet.

## Code by others

| What | Where | License |
|---|---|---|
| Geist font | `src/styles/geist.woff2` | [SIL Open Font License 1.1](src/styles/geist-license.txt) |
| Lucide icons | `src/icons.json` | [ISC, partly MIT](src/icons-license.txt) |

Everything else comes from npm and is MIT, ISC or similar. The library search opens files with libzim, which is GPL version 3 ([Q-9](../docs/open-questions.md#q-9-which-license-for-this-repo)).
