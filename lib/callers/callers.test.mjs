// Samples of the caller contract in code (core step 920-2; README «Callers», skill serve-callers): whose key pays, the ledger line, the
// history per caller — on a stub provider, a scratch vault and a stub core on the loopback. `npm run test:callers`; exit code 1 on any miss.
import { createServer } from 'node:http'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { callerApp, callerName, keyFor, keyState, mine, paidCall, tagged } from './callers.mjs'

let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` — ${String(JSON.stringify(got)).slice(0, 400)}`}`); if (!ok) failed++ }

const W = mkdtempSync(join(tmpdir(), 'callers-'))
const data = join(W, 'data', 'services', 'exa')            // this native's data folder → its id «exa»
const dir = join(W, 'element')                             // ELEMENT_DIR: the owner's key file lives here
mkdirSync(join(data, 'callers', 'abc12'), { recursive: true })
mkdirSync(dir, { recursive: true })
const OWN = 'own-key-of-abc12-0000'
const OWNER = 'owner-key-of-the-architect-9999'
writeFileSync(join(data, 'callers', 'abc12', 'secrets.env'), `EXA_API_KEY=${OWN}\n`)
writeFileSync(join(dir, '.env.local'), `SETTINGS_SECRET=x\nEXA_API_KEY=${OWNER}\n`)
const env = { SERVICE_DATA_DIR: data, ELEMENT_DIR: dir, SETTINGS_SECRET: 'native-own-key' }

const it = (extra = {}) => ({ kind: 'integration', what: 'web search', service: 'exa.ai', env: 'EXA_API_KEY', keys: 'https://dashboard.exa.ai/api-keys', payer: 'caller', fallback: 'refuse', ...extra })
const card = (integration) => ({ capabilities: { extensions: [{ uri: 'https://fractera.ai/a2a/ext/node/v1', params: { process: [integration] } }] } })
const A = { kind: 'element', id: 'abc12' }                  // has its own key in the vault
const B = { kind: 'element', id: 'def34' }                  // has none
const NODE = { kind: 'node' }
const lines = []
const record = (l) => lines.push(l)
const apps = { abc12: 'project', def34: 'project', own56: 'own' }
const appOf = async (id) => apps[id] ?? null
let seenKey = null
const run = async (key) => { seenKey = key; return { status: 200, data: { results: [1] }, costDollars: 0.007 } }
const call = (caller, integration, extra = {}) => paidCall(caller, { env: 'EXA_API_KEY', who: 'search', endpoint: '/search', run }, { env, card: card(integration), appOf, record, ...extra })

try {
  // 1. its own key
  let r = await call(A, it())
  check('1 own key: the call runs on the caller\'s own key, payer own, the cost back', r.ok && seenKey === OWN && r.payer === 'own' && r.cost === 0.007, { ...r, seenKey })
  check('1 the ledger line: for whom, payer own, costMicros 7000 — and no key', lines.at(-1)?.for === 'abc12' && lines.at(-1)?.payer === 'own' && lines.at(-1)?.costMicros === 7000 && !JSON.stringify(lines.at(-1)).includes(OWN), lines.at(-1))

  // 2. a project element without a key, the author allows the owner's key
  seenKey = null
  r = await call(B, it({ fallback: 'owner-for-project' }))
  check('2 project caller, no key, owner-for-project → the owner\'s key, payer owner', r.ok && seenKey === OWNER && r.payer === 'owner' && lines.at(-1)?.payer === 'owner' && lines.at(-1)?.for === 'def34', { ...r, seenKey })

  // 3. an app of its own without a key — never the owner's key, even when the author allows the fallback
  seenKey = null
  r = await call({ kind: 'element', id: 'own56' }, it({ fallback: 'owner-for-project' }))
  check('3 an app of its own, no key → 412 no_caller_key, run never called, the owner\'s key never used', !r.ok && r.status === 412 && r.body?.error === 'no_caller_key' && seenKey === null, r)
  check('3 the refusal names the window with this element and the page of keys', /--secret EXA_API_KEY --for exa --where https:\/\/dashboard\.exa\.ai\/api-keys/.test(r.body?.window ?? ''), r.body)

  // 4. the author refuses the fallback
  seenKey = null
  r = await call(B, it({ fallback: 'refuse' }))
  check('4 fallback refuse → 412 for a project caller too', !r.ok && r.status === 412 && seenKey === null, r)
  r = await call(B, it({ fallback: undefined }))
  check('4 no fallback written → refuse is the default', !r.ok && r.status === 412, r)

  // 5. the core is silent at the moment of the choice
  seenKey = null
  r = await call(B, it({ fallback: 'owner-for-project' }), { appOf: async () => null })
  check('5 the core silent → refused, never the owner\'s key', !r.ok && r.status === 412 && seenKey === null, r)

  // 6. payer owner
  seenKey = null
  r = await call(B, it({ payer: 'owner', keys: undefined, fallback: undefined }))
  check('6 payer owner, a project caller → the owner\'s key', r.ok && seenKey === OWNER && r.payer === 'owner', r)
  seenKey = null
  r = await call({ kind: 'element', id: 'own56' }, it({ payer: 'owner', keys: undefined, fallback: undefined }))
  check('6 payer owner, an app of its own → 403 owner_pays_project_only', !r.ok && r.status === 403 && r.body?.error === 'owner_pays_project_only' && seenKey === null, r)
  seenKey = null
  r = await call(NODE, it())
  check('6 the node (the core, a native) → the owner\'s key', r.ok && seenKey === OWNER && lines.at(-1)?.for === 'node', r)

  // 7. what the contract refuses by itself
  r = await call(A, null)
  check('7 the card declares no integration → 500 integration_undeclared', !r.ok && r.status === 500 && r.body?.error === 'integration_undeclared', r)
  r = await call({ kind: 'element', id: '../etc' }, it())
  check('7 a caller with a broken id is never taken for the node → 401', !r.ok && r.status === 401 && callerName({ kind: 'element', id: '../etc' }) === null, r)
  const noOwner = await keyFor(NODE, it(), { env: { SERVICE_DATA_DIR: data, ELEMENT_DIR: join(W, 'nowhere') }, appOf })
  check('7 no owner key anywhere → 412 no_owner_key', !noOwner.ok && noOwner.status === 412 && noOwner.body?.error === 'no_owner_key', noOwner)
  r = await paidCall(A, { env: 'EXA_API_KEY', who: 'search', endpoint: '/search', run: async () => { throw new Error('ECONNREFUSED') } }, { env, card: card(it()), appOf, record })
  check('7 the provider unreachable → 502, and the ledger keeps a refusal line with for/payer', !r.ok && r.status === 502 && lines.at(-1)?.ok === false && lines.at(-1)?.for === 'abc12', { r, line: lines.at(-1) })

  // 8. no refusal and no line ever holds a key
  const everything = JSON.stringify(lines)
  check('8 no ledger line holds either key', !everything.includes(OWN) && !everything.includes(OWNER))

  // 9. the real ledger file
  const prev = process.env.SERVICE_DATA_DIR
  process.env.SERVICE_DATA_DIR = data
  await paidCall(A, { env: 'EXA_API_KEY', who: 'search', endpoint: '/search', run }, { env, card: card(it()), appOf })
  process.env.SERVICE_DATA_DIR = prev ?? ''
  if (prev === undefined) delete process.env.SERVICE_DATA_DIR
  const files = readdirSync(join(data, 'usage'))
  const text = readFileSync(join(data, 'usage', files[0]), 'utf8')
  check('9 the real ledger file has the line with for/payer/costMicros and no key', /"for":"abc12"/.test(text) && /"payer":"own"/.test(text) && /"costMicros":7000/.test(text) && !text.includes(OWN) && !text.includes(OWNER), text)

  // 10. history per caller
  const rows = [tagged(A, { q: 'espresso' }), tagged(B, { q: 'tenerife' }), { q: 'before 920' }]
  check('10 B reads only its own history', JSON.stringify(mine(B, rows).map((x) => x.q)) === '["tenerife"]', mine(B, rows))
  check('10 A never sees B\'s', !mine(A, rows).some((x) => x.q === 'tenerife'))
  check('10 the node reads all, a row of before 920 only the node', mine(NODE, rows).length === 3 && !mine(A, rows).some((x) => x.q === 'before 920'))
  check('10 an unknown caller reads nothing', mine({ kind: 'element', id: '../x' }, rows).length === 0)

  // 10b. what a settings screen may say — never a key
  const ks = keyState(env, card(it()))
  check('10b keyState: the owner\'s key is set, one caller gave its own, and no key in the answer', ks.length === 1 && ks[0].env === 'EXA_API_KEY' && ks[0].owner === true && ks[0].callers === 1 && ks[0].fallback === 'refuse' && !JSON.stringify(ks).includes(OWN) && !JSON.stringify(ks).includes(OWNER), ks)
  check('10b keyState of a card with no paid integration is empty', keyState(env, card({ ...it(), payer: undefined })).length === 0)

  // 11. the core's word over the loopback: the stub core answers ?id= with the native's own key, the silent core gives null
  let seenHeader = null
  const core = createServer((req, res) => {
    seenHeader = req.headers['x-node-key']
    const id = new URL(req.url, 'http://x').searchParams.get('id')
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ ok: true, elements: id === 'zz9' ? [{ id: 'zz9', app: 'own' }] : [] }))
  })
  await new Promise((ok) => core.listen(0, '127.0.0.1', ok))
  const url = `http://127.0.0.1:${core.address().port}`
  const app = await callerApp('zz9', { ...env, ARCHITECT_URL: url })
  check('11 the core says own; the native presented its own key', app === 'own' && seenHeader === 'native-own-key', { app, seenHeader })
  const unknown = await callerApp('qq1', { ...env, ARCHITECT_URL: url })
  check('11 an element the core does not know → null', unknown === null, unknown)
  core.close()
  const silent = await callerApp('qq2', { ...env, ARCHITECT_URL: url })
  check('11 the core silent → null (no owner key follows)', silent === null, silent)
} finally {
  rmSync(W, { recursive: true, force: true })
}

console.log(failed ? `===TEST_CALLERS_FAILED=== ${failed}` : '===TEST_CALLERS_OK===')
process.exit(failed ? 1 : 0)
