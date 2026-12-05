---
name: use-dynamic-pages
description: >
  Builder skill. A page whose DATA is read at request time — «мои заказы», an admin list, a user's own screen. Load it before such a
  page or its door: static shell, dynamic widget, the door locks.
---

# Pages with dynamic data — a static shell with a live hole

**Process: build** — a page, its widget and its door are code: a commit, then your deploy.

> A hint in HOW: know a better way for the case in front of you — do it and say so. The locks below are not hints.

The owner of the node, 2026-12-04 (core step 910, Telegram 3482): «Элемент также будет строить сайт как и корень» — «условно Facebook»:
pages read at request time, admin lists, a person's own screen. The core's main agent holds the same skill; yours since step 910-4.

## 1. The model — the page stays prerendered
| Part | Where it runs | What it may touch |
|---|---|---|
| the page — a data folder in its branch (skill `use-page-tree`) | build | the language, its own texts, nothing private |
| the hole — `<branch>/_widgets/dynamic/widget-dynamic-<name>/` (skill `build-widget`) | the browser | only its own door |
| the door — a route in that branch | the request | the session, your data, a neighbour's API |

🔒 `cookies()`, `headers()` or a session read in a page or a layout pull the whole layer out of the prerender — `check:static` refuses
it; take the refusal as the answer. A dynamic ADDRESS — a page per record, `/orders/8f21` — is another decision: ask your person which
they mean, and before building one ask the core (skill `ask-core`).

## 2. The door is the lock; the page is a sign
The page's lock (`AccessGate`, a role folder, `meta.json` → `"roles"`) only explains a refusal: the page's HTML reaches anyone who asks
(skill `use-auth`). So nothing private goes into page data, and every door that serves protected data asks for the role itself, on its
first line: `requireRoles(req, [...])`. Three answers must differ:
```
guest                    → 401 {"error":"Unauthorized"}
signed in, wrong role    → 403 {"error":"Forbidden","requires":[…]}
right role               → the data
```
A door that fronts another service is never more permissive than that service: when its right is wrong, change it there and let the
door follow. The service not answering at all is 502, not 500.

## 3. Where the data lives
People live in the node's sign-in element — never a `users` table of yours: a second copy of people diverges the day an e-mail
changes. Your own records (orders, bookings, notes) live in your space of the node's stores
 (your README says how your data is kept).
A person's data — skill `use-personal-data`.

## 4. The widget owns the behaviour
- Read a neighbouring widget of this element first: take its structure, rhythm and states, never its behaviour or words.
- **Closed by default** — nothing is fetched until a click or the page's own first need; a list of people is the most sensitive and
  most expensive query on its page.
- **Refusals by status:** 401, 403 and 502 are different events and say different words; after a write, reload from the source and
  pass the service's own refusal through.
- A skeleton of its own shape first; an honest empty state that says WHY («сервис пока этого не сообщает») — never invented data.

## 5. The page is finished even when its widget is not
Data that does not exist yet, a field nobody writes, a door a neighbour has not built — finish the page with an honest empty state, say
aloud what is missing and whose it is, open the next step for it (skill `use-development-docs`), and close this step as a success.

## 6. Where it will be found — ask
A page no link leads to exists only for the one who types its address. Closing the page, ask your person — a question, the answer may
be «no» — whether it goes into the account drawer (`lib/menu/account-links.ts`, by its group, never a copy of the roles) or a menu of
your administration (skill `use-site-menu`). A menu item is courtesy, never protection.

## 7. Not for search
The protected layer is `robots: { index: false }` (`check:protected`): no sitemap entry, no canonical, no markdown twin, no structured
data — search work spent on a page behind a role makes invisible things findable.

## Before «done»
`check:types`, `check:i18n`, `check:static`, `check:protected`, `check:api`; the three answers of the door read live; the page seen
(skill `use-eyes`).
