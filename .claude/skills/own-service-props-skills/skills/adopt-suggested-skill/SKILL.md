---
name: adopt-suggested-skill
description: >
  Builder skill. Your person names a skill — «у меня есть навык X, возьми его», «поставь навык», seen in an ad or a post — or gives
  its link. Load it before you look for it: the core checks, you install.
---

# A skill your person suggests

**Process: build** — it ends with a commit in your folder: the checked copy installed with its `SOURCE.md`.

> A hint in HOW: know a better way for the case in front of you — do it and say so. The «never» below is not a hint.

The owner of the node, 2026-11-03: «я услышал бы рекламе про навык, например replica-skill … И должен уметь найти этот навык дать ему
оценку и добавить в проект пользователя … с пометкой навык по предложению пользователя». The judging is the core's (the whole folder,
its scripts, risks, value, the repository's own history — a skill from an ad can be loud and young); the install is yours. The core's
main agent holds the other side (`adopt-suggested-skill` there); yours since core step 910-5.

## How
1. **The checked catalog first:** `skills_find` with its name and what it is for. Found with its verdict — tell your person in one line:
   its name, the stars of its repository, its installs, what it brings, what you already have that does it; a skill marked «not for
   the node» is never proposed.
2. **Not there, or several repositories answer to the name** — the core finds and judges it. Ask your person for the link where they
   saw it (never guess a repository), then: `npm run tell-core -- "My person suggests the skill «<name or link>» for <what for>:
   «<their words>». Judge it and hand it to me after their yes."` Tell them in one line that the core checks it and answers them.
3. **After their yes** a task comes into your input: «Build process: install a skill — …». Follow it word for word: the archive from the
   core, the folder at the root of `.claude/skills/` with its `SOURCE.md` («Origin: suggested by the person»), nothing changed in it;
   scripts in it are never run while installing; your prebuild green; one commit; the report with `npm run reply-core`.
4. **Tell your person** where it went and when you will use it. A design skill also shows in your «Build → Design» tab, where they
   test it on a prototype page.

## Never
- download, copy or install a skill from the internet yourself, or a copy whose fingerprint changed after the check;
- install a skill with named risks, or run its scripts without your person's separate yes;
- send your person's words or files anywhere but the core.
