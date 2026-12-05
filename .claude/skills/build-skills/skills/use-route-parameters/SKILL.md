---
name: use-route-parameters
description: >
  Builder skill. One address, or one address per record — «страница клиента», «страница каждого поста», «карточка заказа». Load it
  before such a page, and before removing anything from an address that holds a record.
---

# One address, or one address per record

**Process: build** — an address is a route of your tree: a commit, then your deploy.

> A hint in HOW: know a better way for the case in front of you — do it and say so. The two stops below are not hints.

The core's main agent holds the same decision for the core; yours since core step 910-5 (the owner of the node, 2026-12-04: «Элемент
также будет строить сайт как и корень»). Dynamic DATA on one fixed address is the skill `use-dynamic-pages`; this one is about the
ADDRESS itself.

## 0. Two things are called «dynamic», and your person cannot tell them apart
| | Dynamic **data** | Dynamic **address** (this skill) |
|---|---|---|
| What varies | what the page shows | **how many pages exist** |
| The address | one, fixed: `/ru/admin/orders` | one per record: `/ru/admin/orders/8f21` |
| Search sees | one page | one page per record (when public) |
A request usually needs both — a list whose rows open a page per record.

## 1. 🛑 Ask before the first file — show the addresses, not the words
Your person says «страница клиента», «карточка заказа», «пусть пациент открывается». Ask ONE question in their words:
> Одна страница для всех или отдельная на каждого? Одна — адрес всегда `/ru/clients`, страница показывает того, кого выбрали; ссылку на
> конкретного клиента не отправить. Отдельная — `/ru/clients/anna-petrova`: настоящая страница на клиента, её можно отправить ссылкой,
> сохранить, а если она публичная — найти в поиске.
Never lead with «dynamic segment» or «slug». Their answer goes verbatim into `development-docs/current-step.md`.

## 2. How it is built here
- **One address** — a static shell and a dynamic widget calling its door (skill `use-dynamic-pages`).
- **A public page per record that the build knows** — a data folder per record in the public branch (skill `use-page-tree`): prerendered,
  indexed, its snippet and markdown twin come by themselves.
- **A page per record the build cannot know** (records live in your data) — a child route of its branch drawn at the first visit:
  `dynamicParams = true` and `generateStaticParams()` returning `[]`, the way `messenger-h2a/[...slug]` draws one conversation. Your
  routes are a closed list: the new route file joins `scripts/check-routes.mjs` with its reason, the data comes only through its door
  with the role checked there, a page behind a role is never indexed. Not sure the tree takes it — ask the core first (skill `ask-core`).

## 3. 🛑 Removing is where the damage happens
«Убери это отсюда», «не нужен id в адресе», «сделай одной страницей» can mean four things:
| What they may mean | What it is |
|---|---|
| hide it from the menu | one line, harmless |
| this record must not be public | a rights change, the page stays |
| no ids showing in the address | change what goes into the parameter, keep the parameter |
| no per-record pages at all | **delete the route — the expensive one** |
Never act on the fourth reading without asking. Before touching a parameter that exists, count what stands on it — links from widgets
of other branches, the menus, the sitemap, the markdown twin — and say it as a number: «на этот адрес ссылаются ещё 6 мест; убрать —
значит править все 6 — делаем?». Narrowing what a route serves is reversible; deleting its folder is not.

## Before «done»
`check:routes`, `check:static`, `check:protected`; a record's address opened live, a missing record answers 404, and the page seen
(skill `use-eyes`).
