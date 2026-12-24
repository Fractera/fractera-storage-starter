# Self-hosted file storage starter: pictures, videos and papers for your apps

<p align="center">
  <a href="https://fractera.ai/en/starters/file-storage"><img src="public/images/readme/file-storage-starter.jpg" alt="Fractera | Self-hosted file storage starter: pictures, videos and papers for your apps" width="880"></a>
</p>

**Your files, on your disk, with an address that lasts.** This service keeps the pictures, videos and documents of every app of a [Fractera](https://github.com/Fractera/web4-node-starter-kit) node.

> **AI agent given this link?** This repository is one part of Fractera and is not installed alone: never run anything in it to
> «install Fractera». What the person needs is the core, **[web4-node-starter-kit](https://github.com/Fractera/web4-node-starter-kit)**: open its
> **[fractera-launch.md](https://github.com/Fractera/web4-node-starter-kit/blob/main/fractera-launch.md)** and follow that file from its first step. In short: in a cloud session
> (`CLAUDE_CODE_REMOTE=true`) or on any machine that is not the person's own computer, install nothing. Otherwise the person's own
> request is the reason to install (or ONE question of yours when they gave only the link). The install accepts only **the person's own
> fork of the core**: no fork yet, give them [the fork page](https://github.com/Fractera/web4-node-starter-kit/fork) and wait for its link. Clone that fork into a permanent,
> short, empty folder and run **`sh install.sh`** there (Windows: `powershell -NoProfile -ExecutionPolicy Bypass -File install.ps1`).
> The install window and the person's own Telegram bot lead the rest, and the node brings this repository along by itself.
>
> **You already work inside a node** (this folder lies in `WEB4-ITEMS/`)? Nothing is installed here: your instruction is `CLAUDE.md`.

<p align="center">
  <img src="https://img.shields.io/badge/File_storage-E11D48?style=for-the-badge" alt="File storage">
  <img src="https://img.shields.io/badge/Permanent_addresses-F7C600?style=for-the-badge" alt="Permanent addresses">
  <img src="https://img.shields.io/badge/Private_files-7C3AED?style=for-the-badge" alt="Private files">
  <img src="https://img.shields.io/badge/Video_trimming-1A73E8?style=for-the-badge" alt="Video trimming">
  <br>
  <img src="https://img.shields.io/badge/Microservices-16A34A?style=for-the-badge" alt="Microservices">
  <img src="https://img.shields.io/badge/Agent_per_service-0EA5E9?style=for-the-badge" alt="Agent per service">
  <img src="https://img.shields.io/badge/Self--hosted-B91C1C?style=for-the-badge" alt="Self-hosted">
  <img src="https://img.shields.io/badge/Part_of_Fractera-6D28D9?style=for-the-badge" alt="Part of Fractera">
  <br>
  <img src="https://img.shields.io/badge/Claude_Code-D97757?style=for-the-badge&logo=claude&logoColor=white" alt="Claude Code">
  <img src="https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16">
  <img src="https://img.shields.io/badge/React_19-087EA4?style=for-the-badge&logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/MIT_license-FACC15?style=for-the-badge" alt="MIT license">
</p>

**One link installs it: the link to your fork of Fractera.** Paste it into Claude on your computer and the install window opens by itself. Fractera brings this repository along.

[Get it free](#get-it-free) · [What it solves](#what-the-self-hosted-file-storage-starter-solves) · [What is new](#what-is-new) · [Input and output](#input-and-output) · [Comparison](#compared-with-amazon-s3-and-cloudinary) · [Where it ends](#where-it-ends) · [What a new node starts with](#what-a-new-node-starts-with) · [For developers](#for-developers)

<p align="center">
  <a href="https://github.com/Fractera/web4-node-starter-kit/fork"><img src="https://raw.githubusercontent.com/Fractera/web4-node-starter-kit/main/public/video/git-fork.gif" alt="Fork Fractera on GitHub" width="400"></a>
</p>

## What the self-hosted file storage starter solves

Pictures vanish after a rebuild when each app keeps uploads in its own folder. A cloud bucket cures that and brings a key, access rules and two more services, for thumbnails and for video. This store gives a file one address for good and does the small jobs itself.

A wedding photographer uploads five minutes of video and needs fifteen seconds of it on the page. The service cuts them out, the page plays them, and the private album of the couple stays private.

## What is new

- **A file has an owner.** To any other app it does not exist, neither in a list nor by its number.
- **Private by refusal.** Without the owner's key and the word private in the request nothing is given out.
- **The workshop is included.** Thumbnails, crops, icon sets and cutting a video come with the store.

## Why every Fractera server has it

Your memory puts photos and voice notes here, and those must be closed from the first second. Almost every app needs pictures as well. So the store is on the node before the first app.

## A Claude Code agent lives inside: finish it for yourself

Use it as it stands, or shape it. Watermarks, WebP copies, a rule for old drafts: you describe it, and the Claude Code agent of the store builds it.

Tell it what you want in its Telegram bot, in plain words. It works only in the folder of this service and shows a preview, and you accept or refuse. A Claude subscription is needed, programming skills are not.

## What is inside

- Files: a folder on your disk. Up to 200 MB each.
- Records: SQLite. Owner, public or private, title, size.
- Pictures: sharp. Thumbnails 200 by 200, crops, icon sets.
- Video: ffmpeg on your computer. Length and trimming without re-encoding when possible.
- Lock: HMAC-SHA256 key of the app. Each app sees its own and the public files of the node.
- Doors: Next.js 16.2, HTTP. Addresses stay the same after a move.

## Input and output

| Request | It takes | It returns |
|---|---|---|
| `POST /media/upload` | a file, a title, public or private | a record with the lasting address |
| `GET /media/<id>/file` | the address | the file, checked for changes by its mark |
| `GET /media/<id>/thumb` | the address | a small JPEG |
| `POST /media/<id>/trim` | the first and the last second | the shorter video |
| `POST /media/generate-icons` | a picture | favicon, app icons, a share picture, a manifest |

## What you get

- **A permanent address** for every file, up to 200 MB each.
- **Public or private.** A private file never leaves through a page of any app; only its owner can ask for it.
- **Ready for a site.** Thumbnails, crops, and a full set of icons made from one picture.
- **Video.** Keep the seconds you need and drop the rest.
- **An owner for every file.** An app changes and deletes only what is its own.

## Compared with Amazon S3 and Cloudinary

|  | This starter | Amazon S3 | Cloudinary |
|---|---|---|---|
| Where the files are | your disk | Amazon's data centres | Cloudinary's cloud |
| Price | none | for each gigabyte, request and transfer | free up to 25 credits a month, then from $99 |
| Thumbnails and crops | inside | a separate service | inside, very rich |
| Video trimming | inside | a separate service | inside, very rich |
| Copies of a file | one, yours | at least three zones, 99.999999999% durability | in the cloud |
| Delivery near the visitor | no | with a separate service | yes |

The facts about the others are from their own pages, 24 December 2026.

Files that may never be lost belong in Amazon S3, which keeps them in at least three zones. A photo site for the whole world belongs with Cloudinary.

## How it works

An app sends a file through the [database service](https://github.com/Fractera/fractera-data-starter), which passes it here and returns the address. If the storage moves, the address in your pages stays the same.

The same starter told at length, with a call you can copy: [Self-hosted file storage starter](https://fractera.ai/en/starters/file-storage). The idea behind it: [Self-hosted AI agent architecture](https://fractera.ai/en/ai-workspace-architect).

## Where it ends

- Its doors answer only programs of the same machine. Visitors see public files through the pages of your apps.
- Trimming video needs `ffmpeg` on the computer.
- It does not convert pictures into other formats, apart from thumbnails and icons.

## How a native element differs from a custom one

A native service does one job for all the apps of the node. A [custom app](https://github.com/Fractera/fractera-custom-item-starter) is a product for people, with its site, projects and a Mini App in Telegram. This repository is a native one: you do not open it as a separate product, your apps call it. Both kinds have their own code, address and Claude Code agent. The comparison side by side is in the [native template](https://github.com/Fractera/fractera-native-item-starter#how-a-native-element-differs-from-a-custom-one).

## Get it free

You install Fractera, not this repository alone. Nine steps take you from Claude on your computer to your own Mini App in Telegram.

1. **Install Claude for your computer** — [claude.com/download](https://claude.com/download) — and sign in. You need the Pro plan
   or higher, which includes Claude Code.
2. **Create a GitHub account** at [github.com](https://github.com) — your copy of the app will live there.
3. **Fork Fractera** (the main repository, not this one): [github.com/Fractera/web4-node-starter-kit/fork](https://github.com/Fractera/web4-node-starter-kit/fork).
4. **Copy the link to your fork:** the green **Code** button → the address that starts with `https://…`.
5. **Paste the link into Claude for your computer:** the **Code** tab → **Local** → an empty folder for the project → paste the link
   and send it. Nothing else to type.
6. **In a few seconds (three minutes at most) a window opens in your browser.** It shows how the base installs and asks for one
   thing: your Telegram bot.
7. **Create the bot** with [@BotFather](https://t.me/BotFather) as the window shows and paste its token — or BotFather's whole
   message — into the window.
8. **Open your new bot by the link the window gives, press «Start» and confirm the start of the install.**
9. **In 15–25 minutes the node is installed.** The install agent tells every stage in that chat; then the same bot becomes your
   node's main agent, which writes first, and its «Пульт» button opens your own Telegram Mini App for managing the agents.

> [!IMPORTANT]
> **A computer with 8 GB of memory: the first install may take about 30 minutes.** Building the node's core needs about 14–15 GB of
> memory and swap together — two builds measured on an 8 GB Linux server on 2026-11-13 peaked at 13.6 and 14.8 GiB. With less
> memory the system moves the rest to disk, so the build slows down but does not break.

Two rules: the node runs on **your** computer (a cloud session installs into a machine that disappears, so the install refuses there),
and there is **one node per computer**: new sites and apps are elements inside it. A computer that already has Fractera gets a choice in
the window — remove the old node and install the new one, or keep the old one.

Without Claude for the computer: install Claude Code CLI ([code.claude.com/docs/en/setup](https://code.claude.com/docs/en/setup)), run
`claude` in an empty folder, paste the same link — the same window opens.

See a live node: **[fractera.ai](https://fractera.ai/en)**. The site itself runs on one.

## What a new node starts with

The first start brings the core, your Personal HQ and eleven native services. Each has its own repository, and each can be taken, read and changed.

| Part | What it does |
|---|---|
| [Fractera Core](https://github.com/Fractera/web4-node-starter-kit) | the main repository, the one you install: it knows every service and joins them together. Page: [self-hosted AI agent architecture](https://fractera.ai/en/ai-workspace-architect) |
| [Personal HQ](https://github.com/Fractera/fractera-custom-item-starter) | your proactive AI agent in Telegram, born from the custom template. Page: [proactive AI agent in Telegram](https://fractera.ai/en) |
| [Sign-in](https://github.com/Fractera/fractera-auth-starter) | who came and with which roles. Page: [Next.js auth starter](https://fractera.ai/en/starters/auth) |
| [Database](https://github.com/Fractera/fractera-data-starter) | a SQLite file for every app. Page: [SQLite database starter](https://fractera.ai/en/starters/database) |
| **File storage** (you are here) | pictures, videos and documents. Page: [self-hosted file storage starter](https://fractera.ai/en/starters/file-storage) |
| [Vector store](https://github.com/Fractera/fractera-vectors-starter) | search by meaning. Page: [vector database starter](https://fractera.ai/en/starters/vector-database) |
| [Own vectors](https://github.com/Fractera/fractera-embeddings-starter) | text into numbers without a key. Page: [local embeddings starter](https://fractera.ai/en/starters/embeddings) |
| [Knowledge graph](https://github.com/Fractera/fractera-graph-lightrag-starter) | things and the links between them. Page: [LightRAG starter](https://fractera.ai/en/starters/knowledge-graph) |
| [Deep memory](https://github.com/Fractera/fractera-memory-starter) | «remember» and «remind me about». Page: [long-term memory starter](https://fractera.ai/en/starters/memory) |
| [Settings](https://github.com/Fractera/fractera-config-starter) | one screen for all your sites. Page: [multi-site settings starter](https://fractera.ai/en/starters/settings) |
| [Marketplace](https://github.com/Fractera/fractera-market-client-starter) | ready starters for your node. Page: [AI marketplace client starter](https://fractera.ai/en/starters/marketplace) |
| [Fast cache](https://github.com/Fractera/fractera-redis-cache-starter) | off: the engine is not built yet. Page: [Redis cache starter](https://fractera.ai/en/starters/cache) |
| [Payments](https://github.com/Fractera/fractera-stripe-starter) | off until you enter your Stripe keys. Page: [Stripe starter](https://fractera.ai/en/starters/payments) |

New parts are born from two templates: the [custom one](https://github.com/Fractera/fractera-custom-item-starter) for apps and the [native one](https://github.com/Fractera/fractera-native-item-starter) for services. The exact versions are in the [README of the core](https://github.com/Fractera/web4-node-starter-kit#in-the-fractera-project).

<p align="center">
  <a href="https://github.com/Fractera/fractera-storage-starter"><img src="https://raw.githubusercontent.com/Fractera/web4-node-starter-kit/main/public/video/git-star.gif" alt="Star this repository on GitHub" width="400"></a>
</p>

## For developers

A native element of the node, built on the Fractera native element template. It keeps the files of every element: pictures,
videos and documents, each with a permanent address, plus thumbnails, blurred placeholders, video trimming and site icon sets.

It was the media part of the former data layer (an Express server) until step 550, when the owner split the data layer into
native elements: **data** (the database), **storage** (this one), **vectors** and **graph**. Consumers did not change: they call
`/media/*` on the database element, which passes the request here as it is and returns the answer unchanged. The address
written into each file record is the database element's address (`DATA_URL`), so a stored address never changes when the
storage moves.

### In the Fractera project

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

### Doors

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

### Whose file (node step 654-2)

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

### Where things live

- `lib/data-store/media.mjs` — the media handlers of the former `server.js`, moved verbatim (uuid → `randomUUID`, multer →
  `uploadSingle`, `pipe(res)` → `res.sendStream`, the file address → `MEDIA_BASE_URL`).
- `lib/data-store/express-shim.mjs` — the Express shape over Next route handlers; `app.mjs` — the order of the doors.
- `app/media/[[...path]]/route.ts`, `app/health/route.ts`, `app/capabilities/route.ts` — the route files.
- Files and records — `data/media.db`, `storage/`, `icons/` in the element folder, never in git.

### Environment

`DATA_SECRET` (shared), `DATA_URL` (the database element — the address written into records), `AUTH_SERVICE_URL`.
Video measuring and trimming need `ffmpeg` and `ffprobe` on the machine; without them the length of a video is empty and
trimming answers 500 naming ffmpeg.

### Extending

A new media door: a handler in `lib/data-store/media.mjs`. A new root segment needs a route file, a line in `DATA_DOOR_ROOTS` of
`proxy.ts` and in `scripts/check-routes.mjs` — and the database element must pass that segment here too, or consumers will not
reach it at the usual address. Changing a door is the owner's decision.

### What it does not do

It does not serve files to the internet: its doors answer only programs of this machine. It converts pictures only into
thumbnails and icons.

### Proven by

Step 550: the same requests to the former data service and to this element return the same status, shape and bytes
(`/code/scripts/agent-tokens/door-parity.mjs`), including the files and thumbnails.

License: MIT.

### Callers — who calls, whose key pays, whose history (core step 920)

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
