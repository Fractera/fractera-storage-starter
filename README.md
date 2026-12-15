# fractera-storage — the object storage of a Fractera node

A native element of the node, built on the Fractera native element template. It keeps the files of every element: pictures,
videos and documents, each with a permanent address, plus thumbnails, blurred placeholders, video trimming and site icon sets.

It was the media part of the former data layer (an Express server) until step 550, when the owner split the data layer into
native elements: **data** (the database), **storage** (this one), **vectors** and **graph**. Consumers did not change: they call
`/media/*` on the database element, which passes the request here as it is and returns the answer unchanged. The address
written into each file record is the database element's address (`DATA_URL`), so a stored address never changes when the
storage moves.

## In the Fractera project

The node's object storage: pictures, videos and documents of every element, each with a permanent address. Elements reach it through the data element (`/media/*`).

You can change it. The code is open under the MIT license and the copy on your node is yours. The node installs this element from
this repository by the tag written in `WEB4-ITEMS-REGISTRY/web4-items.json` of the core; the core does not let you delete a built-in
element or move its address.

To change it, open it in the core (left menu, Native items, Object storage), go to Build and tell its agent in the terminal what you need.
The agent edits the element folder `WEB4-ITEMS/core/storage` and commits.

The change goes live when you press Deploy in Build, Deployments: the element is rebuilt beside the running one and switched over in
seconds. Other elements call its doors by address, request and answer, so a change to a door breaks every element that uses it;
that is a decision for the node owner, while a change inside the element is ordinary work. To keep your version when the node is
reinstalled, save the element to your own GitHub repository in Build, GitHub. A newer Fractera version arrives through Update, which
merges it with your commits, and the element's agent resolves a conflict.

## Doors

Every door but `/health` needs the node data key (`X-Data-Secret`, the same `DATA_SECRET` the installer writes to every
element) or a privileged session (architect, admin, agent) checked by the node's auth element. Through the Cloudflare tunnel
(`cf-ray`) every door answers 404, with a key or without. The lock is `lib/data-store/auth.mjs`, word for word the database's.
An element's own key (`X-Element-Key`, node step 654-1 — the database README tells how it is made and checked) opens the media doors on
that element's own records and the node's public ones (see «Whose file»); a key that does not match gets 401.

| Door | Method | Gives |
|---|---|---|
| `/health` | GET | `{ ok: true }`, no key |
| `/capabilities` | GET | the doors of this element |
| `/media` | GET | `{ ok, items }` — newest first: the node key — every record (`?owner=<id>` — one owner's), an element key — its own and the node's public ones |
| `/media/upload` | POST | multipart, field `file` (≤ 200 MB); optional `title`, `description`, `crop` (JSON `{x,y,w,h}`), `crop_mode`, `visibility` (`public` by default or `private`) |
| `/media/:id` | PATCH | `{ title?, description?, crop_mode?, visibility? }`; `owner` (node or an element id) by the node key only |
| `/media/:id` | DELETE | the file and its record |
| `/media/:id/trim` | POST | `{ start, end }` seconds of a video to keep (ffmpeg, stream copy, re-encode when the cut misses a keyframe) |
| `/media/:id/file` | GET | the file (ETag from size and time, revalidated on every use); a private one only with `?private=1` |
| `/media/:id/thumb` | GET | a 200×200 JPEG thumbnail of a picture |
| `/media/generate-icons` | POST | `{ media_id }` → favicon, app icons, share picture, manifest |
| `/media/icons`, `/media/icons/current` | GET | icon sets, the newest one |
| `/media/icons/:id` | DELETE | an icon set and its files |
| `/media/icons/:id/file/:name` | GET | one file of an icon set |
| `/media/elements/:id` | GET | `{ ok, element, held: { count, bytes } }` — what this store keeps of one element (its files of any visibility and its icon sets); the node data key only (node step 978) |
| `/media/elements/:id` | DELETE | `{ ok, element, removed: { count, bytes } }` — that element's files, rows and icon sets gone; nothing held → the same 200 with zeros. The id matches `^[a-z][a-z0-9]{4,23}$` (else 400); the node's place and another element's are never touched; an element key → 403, no key → 401. The core calls it when it deletes an element |

Example — upload a picture from another element (through the database element, as every consumer does):

```js
const form = new FormData()
form.append('file', new Blob([bytes], { type: 'image/png' }), 'logo.png')
form.append('title', 'Logo')
const r = await fetch(`${process.env.REMOTE_DATA_URL}/media/upload`, {
  method: 'POST',
  headers: { 'X-Data-Secret': process.env.DATA_SECRET },
  body: form,
})
const { item } = await r.json() // item.url — the permanent address of the file
```

## Whose file (node step 654-2)

The owner of the node, 2026-11-05: «объектное хранилище должно быть обновлено не только для использования глубинной памятью но и для
использования просто внутри элемента»; in both node types.

- **Every record has an owner and a visibility** (`owner`, `visibility`). A file uploaded with an element's key is that element's; with
  the node key — the node's. Everything kept before 654-2 is the node's and public, as it was served.
- **An element sees** its own records and the node's public ones: the list, the file, the thumbnail. It changes, trims and deletes only
  its own; another element's record answers 404, the same as a missing one. Icon sets the same: its own and the node's; the node's
  current set never becomes an element's set, and an element's never becomes everyone's.
- **A private file leaves only when asked by name:** `GET /media/:id/file?private=1` (and `/thumb`) with the owner's key or the node key.
  The public route of every element (`/api/media/<id>/file`, the node key, no flag) gets 404 for a private file — so a file the deep
  memory keeps (it uploads them private and marks the ones it kept before) is never served by a page. ✗ Measured 2026-11-05 before
  this: the memory's `anna-650.txt` was served to anyone through the node's temporary address. A private file is sent with
  `Cache-Control: private, no-store`.
- **The node sees all:** every record, `?owner=<id>` for one element's, and `PATCH { owner }` gives a file to an element or back.
- **What it does not do:** the files lie in one folder of this element on the disk; all elements run as one user of the computer, and
  an element's agent is held off the neighbours' files by the node's boundary hook on named paths, not by the operating system.

## Where things live

- `lib/data-store/media.mjs` — the media handlers of the former `server.js`, moved verbatim (uuid → `randomUUID`, multer →
  `uploadSingle`, `pipe(res)` → `res.sendStream`, the file address → `MEDIA_BASE_URL`).
- `lib/data-store/express-shim.mjs` — the Express shape over Next route handlers; `app.mjs` — the order of the doors.
- `app/media/[[...path]]/route.ts`, `app/health/route.ts`, `app/capabilities/route.ts` — the route files.
- Files and records — `data/media.db`, `storage/`, `icons/` in the element folder, never in git.

## Environment

`DATA_SECRET` (shared), `DATA_URL` (the database element — the address written into records), `AUTH_SERVICE_URL`.
Video measuring and trimming need `ffmpeg` and `ffprobe` on the machine; without them the length of a video is empty and
trimming answers 500 naming ffmpeg.

## Extending

A new media door: a handler in `lib/data-store/media.mjs`. A new root segment needs a route file, a line in `DATA_DOOR_ROOTS` of
`proxy.ts` and in `scripts/check-routes.mjs` — and the database element must pass that segment here too, or consumers will not
reach it at the usual address. Changing a door is the owner's decision.

## What it does not do

It does not serve files to the internet: its doors answer only programs of this machine. It converts pictures only into
thumbnails and icons.

## Proven by

Step 550: the same requests to the former data service and to this element return the same status, shape and bytes
(`/code/scripts/agent-tokens/door-parity.mjs`), including the files and thumbnails.

License: MIT.

## Callers — who calls, whose key pays, whose history (core step 920)

Every element of the node may call this element's doors. Three things are the same in every native element; everything else — the
request, the settings, the provider — is its own. Keep this section when you rewrite the README, and name your integrations in it.

1. **Who calls** — from the key in `X-Node-Key`, never from the request: `nodeCaller()` (`lib/node-key.ts`) gives `{ kind: "node" }` or
   `{ kind: "element", id }`. An «element id» in a body is never trusted.
2. **Whose key pays** — the card (`OWN-SERVICE-PROPS/A2A-CARD.json`) says it: an integration of `process`
   (`{ kind: "integration", what, service, env, docs, keys, payer, fallback }`) and, on every door that pays, `spends: ["<ENV NAME>"]`.
   `payer: "caller"` — each caller pays with its own key, typed once by its person in the window «on behalf of» that element; without
   one — `412 no_caller_key` with the window's command, or (`fallback: "owner-for-project"`) the owner's key for a caller of the same
   project. `payer: "owner"` — the owner pays, for the project's own callers only. A caller of another owner never runs on the owner's
   key: provider licences forbid passing it on (Exa's terms, https://exa.ai/terms, 1.1 and 4.2(e)).
3. **The request** — this element's own input, as the card's `input` example shows.

Always also: the cost of the call in every answer; history and memory belong to the caller and another caller never reads them; one
line of the node's ledger per paid call (`lib/usage-ledger.cjs`) — for whom and whose key paid, never the key. Optional: the caller's own
settings (not secret) through a door of yours. How to build it — the skill `serve-callers` and `lib/callers/callers.mjs` (`paidCall`); the core checks the card on
`describe:publish` (`npm run check:passport`), and `npm run check:callers` (in the prebuild) checks the code: the key has one reader,
the card and the code agree, a door's outside call is paid through `paidCall` or marked `@owner-call` / `@free-call` with its reason. The code that calls a provider holds the key it calls with: advise a separate key for
every native element.
