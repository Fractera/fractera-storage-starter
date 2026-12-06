// THE CALLER CONTRACT IN CODE (core step 920-2; Roma, the owner of the node, 2026-12-06, Telegram 4172: «каждый кастомный элемент сам
// платил за свои поиски внёс свою историю»). The words — README «Callers» and the skill `serve-callers`; the card's rule — the core's
// passport check (`payerProblems`, step 920-1). One door of this element that calls a paid provider for a caller goes through `paidCall`:
//
//   import { paidCall, tagged, mine } from '../../../lib/callers/callers.mjs'
//   const r = await paidCall(caller, { env: 'EXA_API_KEY', who: 'search', endpoint: '/search', run: async (key) => {
//     const res = await fetch('https://api.exa.ai/search', { method: 'POST', headers: { 'x-api-key': key }, body })
//     const data = await res.json()
//     return { status: res.status, data, costDollars: data.costDollars?.total }      // the provider's own cost, when it gives one
//   } })
//   if (!r.ok) return { status: r.status, body: r.body }                               // 412 with the window, 403, 502 — said in words
//   … r.result.data … r.cost (dollars or null) … r.payer ('own' | 'owner')
//
// WHOSE KEY — the integration of the card names it (`payer`, `fallback`):
//   payer caller — an element calling: its OWN key from this element's vault (`<SERVICE_DATA_DIR>/callers/<id>/secrets.env`, written by the
//     core when the person types it in the window «on behalf of» that element — 920-4), read at every call, so no restart; none →
//     `fallback: owner-for-project` and the core says the caller is part of the project → the owner's key; else 412 `no_caller_key`
//     with the command of that window. The core or a native (the node) calling — the owner's key: they are the project's own.
//   payer owner — the owner's key, for the node and the project's own elements; an app of its own → 403 `owner_pays_project_only`.
//   «The core says» — `GET <core>/api/node/elements?id=<id>` → `app`; asked only on the owner's path; the core silent → the owner's key is
//   NOT used (a caller of another owner never runs on it: provider licences forbid passing a key on — Exa's terms 1.1, 4.2(e)).
// Every paid call writes ONE line of the node's ledger (`lib/usage-ledger.cjs`): for whom (`for`), whose key (`payer`), the cost
// (`costMicros`) — never the key. History and memory of a call carry their caller (`tagged`) and a read returns the caller's own (`mine`).
// 🔒 The key never leaves `run`: it is not returned, logged, written or put into a refusal.
import { readdirSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { coreUrlOf } from '../neighbour.mjs'
// a static import, never createRequire: the build's file tracer follows it into a standalone server (✗ a required path it cannot see)
import ledger from '../usage-ledger.cjs'

const EXT = 'https://fractera.ai/a2a/ext/node/v1'
const ENV_NAME = /^[A-Z][A-Z0-9_]{1,63}$/
const ID = /^[a-z0-9][a-z0-9-]{0,39}$/
const APP_TTL_MS = 60_000

/** The name a record carries for a caller: its element id, `node` (the core or a native element), or null — never guessed as the node. */
export const callerName = (caller) => (caller?.kind === 'node' ? 'node' : caller?.kind === 'element' && ID.test(String(caller.id ?? '')) ? caller.id : null)

/** This element's own id — the last folder of its data folder (`data/services/<id>`, given by the installer). */
export const selfId = (env = process.env) => basename(String(env.SERVICE_DATA_DIR ?? '').trim()) || null

const dirs = (env) => [...new Set([String(env.ELEMENT_DIR ?? '').trim(), process.cwd()].filter(Boolean))]

/** This element's card — from its folder (`ELEMENT_DIR`; a standalone server runs from its build folder), else the process folder. */
export function readCard(env = process.env) {
  for (const d of dirs(env)) {
    try { return JSON.parse(readFileSync(join(d, 'OWN-SERVICE-PROPS', 'A2A-CARD.json'), 'utf8')) } catch { /* the next folder */ }
  }
  return null
}

/** The integration of the card whose key's variable is `name`, or null. */
export function integrationOf(card, name) {
  const params = (card?.capabilities?.extensions ?? []).find((e) => e?.uri === EXT)?.params ?? {}
  return (Array.isArray(params.process) ? params.process : []).find((p) => p?.kind === 'integration' && p.env === name) ?? null
}

const readVar = (file, name) => {
  try {
    const m = readFileSync(file, 'utf8').match(new RegExp(`^${name}=(.*)$`, 'm'))
    return m ? m[1].trim().replace(/^["']|["']$/g, '') : ''
  } catch { return '' }
}

/** A caller's own key from this element's vault, read at every call; '' when it has none. */
export function callerSecret(name, id, env = process.env) {
  const data = String(env.SERVICE_DATA_DIR ?? '').trim()
  if (!data || !ENV_NAME.test(name) || !ID.test(String(id ?? ''))) return ''
  return readVar(join(data, 'callers', id, 'secrets.env'), name)
}

/** The owner's key: the process environment, then this element's key file (its folder, then the build copy). */
export function ownerSecret(name, env = process.env) {
  if (!ENV_NAME.test(name)) return ''
  if (String(env[name] ?? '').trim()) return String(env[name]).trim()
  for (const d of dirs(env)) { const v = readVar(join(d, '.env.local'), name); if (v) return v }
  return ''
}

const apps = new Map()
/** Whether element `id` is part of the project or an app of its own — the core's word, kept a minute; null when the core is silent. */
export async function callerApp(id, env = process.env, now = Date.now) {
  const known = apps.get(id)
  if (known && now() - known.at < APP_TTL_MS) return known.app
  const core = coreUrlOf(env)
  const own = String(env.SETTINGS_SECRET ?? '').trim()
  if (!core || !own || !ID.test(String(id ?? ''))) return null
  try {
    const r = await fetch(`${core}/api/node/elements?id=${encodeURIComponent(id)}`, { headers: { 'X-Node-Key': own }, signal: AbortSignal.timeout(5000) })
    const b = await r.json().catch(() => null)
    const app = r.ok && b?.ok && Array.isArray(b.elements) && b.elements[0]?.id === id ? b.elements[0].app : null
    if (app !== 'project' && app !== 'own') return null
    apps.set(id, { app, at: now() })
    return app
  } catch { return null }
}

const refuse = (status, error, reason, extra = {}) => ({ ok: false, status, body: { error, reason, ...extra } })

/** The window the caller's person opens to give this element their own key (920-4) — the command its agent runs. */
const windowOf = (it, env) => `npm run ask-person -- "<why, in your person's language>" --secret ${it.env} --for ${selfId(env) ?? '<this element>'} --where ${it.keys}`

/** Which key pays for this caller: `{ ok: true, key, payer }` or a refusal `{ ok: false, status, body }` (never naming the key). */
export async function keyFor(caller, it, { env = process.env, appOf = (id) => callerApp(id, env) } = {}) {
  const me = callerName(caller)
  if (!me) return refuse(401, 'caller_unknown', 'the caller is not named by a key of this node')
  const owner = () => {
    const key = ownerSecret(it.env, env)
    return key ? { ok: true, key, payer: 'owner' } : refuse(412, 'no_owner_key', `the owner of this element has not given its ${it.service ?? it.env} key yet — its person types it in this element's own window (npm run ask-person -- --secret ${it.env})`)
  }
  if (me === 'node') return owner()
  if (it.payer === 'caller') {
    const own = callerSecret(it.env, me, env)
    if (own) return { ok: true, key: own, payer: 'own' }
    if ((it.fallback ?? 'refuse') === 'owner-for-project' && (await appOf(me)) === 'project') return owner()
    return refuse(412, 'no_caller_key', `«${me}» pays for ${it.service ?? it.env} with its own key, and has not given one yet: its person types it once in the window — ${it.keys ? `a key is got at ${it.keys}` : 'the card names where'}`, { window: windowOf(it, env) })
  }
  if (it.payer === 'owner') {
    if ((await appOf(me)) === 'project') return owner()
    return refuse(403, 'owner_pays_project_only', `the owner of this element pays for the project's own elements only, and «${me}» is not known as one (an app of its own, or the core is silent)`)
  }
  return refuse(500, 'payer_undeclared', `the card's integration ${it.env} declares no payer — skill serve-callers`)
}

/**
 * One paid call for a caller. `run(key)` makes the call and returns `{ status, costDollars?, usage?, … }`; the result comes back whole
 * as `result`, with `payer` and `cost` (dollars or null). A refusal — `{ ok: false, status, body }`. deps (tests): env, card, appOf, record.
 */
export async function paidCall(caller, { env: name, who, endpoint, model, run }, deps = {}) {
  const env = deps.env ?? process.env
  const record = deps.record ?? ledger.record
  const card = deps.card !== undefined ? deps.card : readCard(env)
  const it = integrationOf(card, name)
  if (!it || !it.payer) return refuse(500, 'integration_undeclared', `the card declares no integration with env ${name} and a payer — skill serve-callers`)
  const pick = await keyFor(caller, it, { env, ...(deps.appOf ? { appOf: deps.appOf } : {}) })
  if (!pick.ok) return pick
  const line = { who, provider: it.service, endpoint, model, for: callerName(caller), payer: pick.payer }
  const started = Date.now()
  let result
  try {
    result = await run(pick.key)
  } catch (e) {
    record({ ...line, ok: false, reason: 'unreachable', message: String(e?.message ?? e).slice(0, 300), ms: Date.now() - started })
    return refuse(502, 'provider_unreachable', `${it.service ?? 'the provider'} did not answer: ${String(e?.message ?? e).slice(0, 200)}`)
  }
  const status = Number(result?.status ?? 200)
  const costMicros = Number.isFinite(result?.costDollars) ? Math.round(result.costDollars * 1e6) : undefined
  const u = result?.usage ?? {}
  record({ ...line, status, ok: status < 400, costMicros, ms: Date.now() - started, tokensIn: u.prompt_tokens ?? u.input_tokens, tokensOut: u.completion_tokens ?? u.output_tokens })
  return { ok: true, result, payer: pick.payer, cost: costMicros !== undefined ? costMicros / 1e6 : null }
}

/**
 * What a settings screen may say about the keys — never a key: for every paid integration of the card, whether the owner's key is set
 * and how many callers gave their own. A screen reads this instead of the key (check:callers rule A: the key has one reader).
 */
export function keyState(env = process.env, card = readCard(env)) {
  const params = (card?.capabilities?.extensions ?? []).find((e) => e?.uri === EXT)?.params ?? {}
  const data = String(env.SERVICE_DATA_DIR ?? '').trim()
  let cells = []
  try { cells = data ? readdirSync(join(data, 'callers')).filter((id) => ID.test(id)) : [] } catch { cells = [] }
  return (Array.isArray(params.process) ? params.process : []).filter((p) => p?.kind === 'integration' && p.payer && ENV_NAME.test(String(p.env ?? ''))).map((p) => ({
    env: p.env, service: p.service ?? null, payer: p.payer, fallback: p.fallback ?? (p.payer === 'caller' ? 'refuse' : null),
    owner: Boolean(ownerSecret(p.env, env)), callers: cells.filter((id) => Boolean(callerSecret(p.env, id, env))).length,
  }))
}

/** A record of a call, marked with its caller — history, a kept result, a memory note. */
export const tagged = (caller, row) => ({ ...row, caller: callerName(caller) ?? 'unknown' })

/** The rows a caller may read: its own; the node (the core, a native) reads all. A row without a caller belongs to nobody but the node. */
export const mine = (caller, rows) => {
  const me = callerName(caller)
  return me === 'node' ? rows : me ? rows.filter((r) => r?.caller === me) : []
}
