---
name: review-page
description: >
  Builder skill. Grade a finished page of yours against your approved design — screenshots first, then one of three grades: 1 «replace
  X → Y», 2 «move X and Z», 3 «looks great». Load it when your person asks to assess a page.
---

# Review your own page against your approved design

**Process: build** — the verdict leads to section changes, made after your person's yes.

> A hint in HOW: know a better way for the case in front of you — do it and say so. The price below is not a hint.

The core's main agent reviews elements' pages the same way (`review-page` there, core step 577-6); yours since core step 910-5, so
your person can ask you directly. The owner's three grades are the whole verdict.

## 1. The eyes first — the screenshots
`npm run eyes -- <your address>/<lang>/<page> --full` and the same with `--width 390` (skill `use-eyes`): the built page, its console and
what covers what. A broken page or a red page guard (`scripts/check-page-sequence.mjs`) is already grade 1 or 2 — no review needed.

## 2. The price — named before the review
An image 1440×900 ≈ 1 700 tokens, 390 wide ≈ 600; a page of three screens at both widths ≈ 7–8 thousand per language, the design and
the rubric ≈ 5 thousand more. An estimate, not a measurement — say so, and review after their yes.

## 3. The rubric
1. **Your approved design:** `DESIGN.md` and the screenshots of the approved prototype (`app/[lang]/(protectedLayer)/prototypes/_pages/
   <id>/shots/`) — does this page speak the same language: composition, rhythm, imagery, «do» and «don't».
3. **The page's mode** — a landing persuades, an admin screen serves work (skill `interface-design`).

## 4. The verdict — exactly one of three grades, with named sections
| Grade | When | What is named |
|---|---|---|
| **1** «does not meet the standard — replace X → Y» | a section is not for this place or task | `X → Y` by section names; `X → (new)` when the right one does not exist yet |
| **2** «better, but out of place — move X and Z» | the sections are right, their order or neighbours are not | which sections and where |
| **3** «looks great» | nothing that changes sections | small things in a line; they do not lower the grade |
A complaint about the WORDS inside a right section is a line under the verdict, not a replacement. No false complaints: on a right page
never invent a replacement for the sake of a grade.

## 5. After the verdict
The grade, the named sections and the screenshots go to your person; fixes start after their yes — a new section in your design pass
(`.claude/modes/build-design.md`). The verdict and their word go into `development-docs/current-step.md`. No review runs by itself.
