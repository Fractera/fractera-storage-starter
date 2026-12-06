---
name: serve-callers
description: >
  Builder skill. A door of this native that calls a paid provider for the node's elements: who calls comes from the key, whose key
  pays is declared in the card (payer, spends), the cost goes back in the answer, history and memory stay the caller's, one ledger
  line per call. Load before building a door that spends money or keeps a caller's history, and when a caller asks to pay with its own key.
---

<!-- PROOF · NOT PROVEN live yet: written 2026-12-06 (core step 920-1..3); proven by samples — the card rule (core
     scripts/passport-payer.test.mjs), lib/callers (callers.test.mjs), the guard (check-callers.test.mjs, --spoil); live with Exa in 920-7 -->

# Serve callers on their own key

**Process: build** — code, card, commit, rebuild.

A hint, not a law: models of late 2026 work worse under rigid step-by-step instructions. The laws below are not hints.

Roma, the owner of the node (2026-12-06, Telegram 4172): «каждый кастомный элемент сам платил за свои поиски внёс свою историю» — and
every native is born with this skeleton. Three things are the same in every native; everything else — the request, the settings, the
provider — is its own.

## The three
1. **Who calls** — from the key in `X-Node-Key`, never from the request: `nodeCaller()` (`lib/node-key.ts`) gives `{ kind: "node" }`
   (the core or a native) or `{ kind: "element", id }`. An «element id» field in a body is never trusted — it would let one element
   spend another's money.
2. **Whose key pays** — the card says it, in `OWN-SERVICE-PROPS/A2A-CARD.json`, extension `process`:
   `{ "kind": "integration", "what": "…", "service": "exa.ai", "env": "EXA_API_KEY", "docs": "https://…", "keys": "https://…",
   "payer": "caller", "fallback": "refuse" }`, and every door that pays: `"spends": ["EXA_API_KEY"]` — NAMES, never a key (the card is
   published).
   - `payer: "caller"` — each caller pays with its own key, typed once by its person in the window «on behalf of» that element; no key →
     `412 no_caller_key` with the window's command, or with `fallback: "owner-for-project"` the owner's key for a caller of the same project.
   - `payer: "owner"` — the owner of this native pays, for the project's own callers only.
   - **A caller of another owner (an app of its own) never runs on the owner's key** — provider licences forbid passing it on (Exa's
     terms, https://exa.ai/terms: 1.1 «non-sublicensable», 4.2(e) no «resell, lease or sublicense … to any third party»). Read your
     provider's own terms before you choose a fallback.
3. **The request** — this native's own input, shown by the card's `input` example.

## Always also
- **The cost of the call in every answer** (Exa's `costDollars` is the pattern) — a caller sees what it spent.
- **History and memory are the caller's**: every record carries its caller, a read returns only the caller's own (the node — all).
- **One line of the node's ledger per paid call** (`lib/usage-ledger.cjs`, `npm run money` in the core): for whom, whose key paid —
  never the key, the prompt or the answer.
- Optional: the caller's own settings (not secret), set through a door of yours.
- A settings screen says only `keyState()` (lib/callers): whether the owner's key is set and how many callers gave their own — never a key.

## Build it
1. The integration and `spends` in the card → `npm run check:passport` (the core's rule) prints no violation.
2. The door — skill `add-door`; its work goes through the skeleton `lib/callers/` (920-2): the key by the order above, the call, the
   ledger line, the cost back; history through it too (`tagged`, `mine`). Never read the provider's key from `process.env` or
   `.env.local` in a door.
2a. `npm run check:callers` (in the prebuild) holds it: the key of a paid integration has one reader (`lib/callers/`); the card and the
   code agree (`spends` ↔ `paidCall`); a door's outside call without `paidCall` carries `// @owner-call <why>` (this element's own work,
   its owner pays) or `// @free-call <why>` (nothing is paid).
3. Samples in the door's test: two callers — one never sees the other's history; a caller without a key — 412 with the window; a caller
   of another owner — never the owner's key.
4. The README section «Callers» names your integrations; one commit → `npm run describe:publish` → deploy.

**Honest limit:** the code that calls the provider holds the key — tell the person to make a separate key for every native, so one can
be revoked alone.
