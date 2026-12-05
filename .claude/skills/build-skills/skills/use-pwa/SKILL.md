---
name: use-pwa
description: >
  Builder skill. Your site installed like an app — the manifest per language, icons, iOS splash, the service worker, the install
  button. Load it on «сделай устанавливаемым», «иконка не та», «белый экран при запуске», offline.
---

# The installable side of your site

**Process: build** — the manifest, the worker and the icons are code and files: a commit, then your deploy.

> A hint in HOW: know a better way for the case in front of you — do it and say so. The two locks below are not hints.

It is the same site, installed: no store, no second codebase — a manifest, a worker and a browser that agrees the site is installable.
The core holds the same skill for its own site; yours since core step 910-5 (your tree has the same parts).

## 1. A manifest per language
Every language links its own `/<lang>/manifest.webmanifest`, all built by `lib/pwa/manifest.ts` — `check:pwa` refuses one assembled
anywhere else. `id` is mandatory (the language's start address: without it a domain connected later makes a SECOND app beside the
first); `name` is the site name, never the page title; `themeColor` for both colour schemes in `generateViewport`.

## 2. Icons and splash screens are files, and the gate checks the files
Your person uploads one image and the settings cut the set (192, 512, **maskable**, `apple-touch-icon`, favicons) into `iconSet`, which
overrides the rest; until then `npm run icons:default` ships neutral icons — a manifest without icons means the app cannot be installed.
`maskable` is a separate file with a margin. iOS splash screens are mandatory (`components/pwa/ios-splash.tsx`): without them iOS
paints a white screen on launch. `check:pwa` compares what is declared with what is on disk.

## 3. 🔒 The worker never serves a document from cache first
`public/sw.js`: documents — network first, cache only with no network; hashed static `/_next/static/…` — cache; everything else
(api, images) — untouched. Your settings change texts without a rebuild, so a cached page diverges the same minute. Offline covers
pages already seen, nothing else — say so. No worker outside a secure context (`localhost` and https register; plain http gets none —
not a fault). The platform switch «offline copy» (`offlineCache`) turns it off.

## 4. 🔒 The worker makes your browser measurements lie
A registered worker serves the previous build exactly while you check whether your change arrived. Before measuring in a browser:
unregister the worker AND clear `caches` — one of the two proves nothing (`components/pwa/register-sw.client.tsx` can unregister).

## 5. The install button waits for the browser
It appears only after `beforeinstallprompt`; a dismissal is remembered for 30 days. Its words live in
`components/pwa/install-prompt.i18n.ts` in 82 languages, resolved on the server.

## Before «done»
`npm run check:pwa`; `curl <your address>/ru/manifest.webmanifest` — `lang`, `name`, `start_url` in that language; network-first proven
by a planted stale copy that must NOT come back. Say plainly which half you proved: «built and served» is honest, «PWA works» needs a
phone.
