---
name: use-deep-memory
description: >
  Both natures. Your person wants something kept or brought back — «запомни», «сохрани», «не забудь», «напомни о», «что я говорил
  про…», in any language. Load it before keeping or recalling, and before you design how anything is kept or found: which store of
  the node already does it.
---

# The deep memory — remember and recall, for your work

**Process: both** — keeping and recalling are the working process (data only: no commit, no build; a few lines in your person's
language); the section «Which store» serves a design in the build process.

> A hint in HOW: know a better way for the case in front of you — do it and say so.

The node's memory element keeps facts found by meaning, with their date and source; every element has its own space in it, opened
with its own key — a neighbour never finds what was said through you, and the core's main agent reads every space with the node's
key (core steps 596, 654, 825-3; the element got the main agent's memory skill in step 910-4).

## A memory request — by purpose, never by a word
The owner of the node, 2026-10-26: «анализ прямого совпадения это вариант который нельзя использовать» — 82 languages, typos, a
phone's autocorrect. Read what your person wants:
- to keep a fact of your work for later — a client, a product, a decision of a project, what was done → **remember**, in your space;
- to get back what was said or kept → **recall**;
- how you should work with them («отвечай коротко») → your way with them from now on, and remember too when they asked;
- a time («напомни завтра в 9») → your calendar (skill `schedule-cron-automations-calendar-reminders-recurring-and-one-time-tasks`),
  never the memory;
- a decision of the step you are building with them right now → verbatim into `development-docs/current-step.md` (skill
  `use-development-docs`), not the memory;
- their own life outside your field, or the node itself → the core's main agent keeps it: `npm run tell-core -- "<their words>"`;
- the same word in another task is not memory: «запиши меня к врачу», «сохрани файл в проект».
Unclear — one short question.

## Remember and recall
- A native element has no memory command of its own yet: pass «запомни …» and «напомни о …» to the core's main agent with
  `npm run tell-core -- "<their words>"`; it keeps and recalls them in the node's memory and answers your person.
- In Telegram reply first, in one line («Принято, запоминаю»), then the result: say what the memory kept from its answer, never more;
  a refusal — its reason, in their words. Recall: one answer — the fact, its date and where it comes from; a guess said as a guess;
  nothing found — «об этом ничего не записано».

## Which store — before you design how anything is kept or found
The owner of the node, 2026-12-04 (Telegram 3579–3585), after the core's main agent nearly built a second mirror of the projects tree
beside the graph the node already has: «…из-за того что отсутствует такой навык … чуть-чуть не построил зеркало». Before you design
storage, search, a mirror or a memory — this table first; a second copy of what a store already does is the defect.
- What your key opens in each store — ask the core (`npm run ask-core`).

**What the deep memory is** (the native element `memory`). A phrase, a photo, a PDF or a voice note is parsed ONCE by a model — Claude
on the node's subscription, or OpenAI while the node's key has money on its account — into facts laid into four stores: a row of the
data element's table, a vector by meaning (the node's `embeddings`, no key), a ready graph of who and what is connected in its own space
of the graph element, the whole thing in the object store. A recall climbs from cheap to expensive — the table, the graph, the vectors,
at most one model call — and answers with the date, the source, how sure (affirmative · presumed · depends) and the depth it reached.
Every element has its own space; the core's main agent reads every one. Its prices and limits: every remember costs one model parse, so
it keeps what a person said and decided, never every click; it is off by default and wakes for a memory task, or by itself while more
than 1 GB is free; it never works while `embeddings` is down; it cannot forget yet.

| The job | The store |
|---|---|
| keep what a person said or sent and find it by meaning, with its date and how sure | the deep memory — remember / recall |
| a structure written by functions — a tree, a catalogue, a mirror — found by meaning with its neighbours, no model | the graph directly: a ready graph into a space of your own (`lib/fractera/knowledge.ts`, `learn` and `ask`); one call ≈ 2.4–3.5 s (a process per call — never before every message); a repeated insert REPLACES an entity's description and ADDS a chunk whose text differs (the same text is the same chunk); an entity cannot be deleted yet; a `file_path` mark uses `:`, never `/` (LightRAG keeps only what follows the last slash), and comes back in `file_path` (`origin` names whose space answered); the similarity threshold is asked per query — 0.45 held on the node's skills base and on the chats, measure your own; the meaning misses a bare abbreviation and a declined word — a words layer by functions beside it |
| one passage found by meaning | the vectors (`lib/fractera/vectors.ts`) |
| an exact list, a filter, a count, a state, a date | your tables in the data element |
| what was said in a conversation, before every message, free | the base memory — the diary and its recall hook; nothing to call |
| what your person cares about, for one warm footnote | the interests (skill `proactivity`) |

Stores combine — a tree in your tables, its mirror in the graph, your person's words in the deep memory — but each job lives in ONE
store.

## Never
- Keep or recall when your person switched memory off («не запоминай») — until «запоминай снова».
- Promise forgetting: the deep memory cannot forget yet.
- Keep someone else's personal data beyond what the work needs (skill `use-personal-data`).
