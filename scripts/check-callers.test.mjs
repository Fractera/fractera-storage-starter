// Samples of check:callers (core step 920-3): each rule refuses its breach and lets the honest shape pass, on scratch element trees.
// `npm run test:check-callers`; exit code 1 on any miss.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { callersFindings } from './check-callers.mjs'

let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` — ${String(JSON.stringify(got)).slice(0, 500)}`}`); if (!ok) failed++ }
const EXT = 'https://fractera.ai/a2a/ext/node/v1'
const exa = { kind: 'integration', what: 'web search', service: 'exa.ai', env: 'EXA_API_KEY', keys: 'https://dashboard.exa.ai/api-keys', payer: 'caller' }
const cardOf = (process, doors) => ({ capabilities: { extensions: [{ uri: EXT, params: { process, doors } }] } })
const door = (path, spends) => ({ skill: 's', protocol: 'http', method: 'POST', path, key: 'node-key', ...(spends ? { spends } : {}) })

const trees = []
const tree = (files) => {
  const root = mkdtempSync(join(tmpdir(), 'check-callers-'))
  trees.push(root)
  for (const [p, text] of Object.entries(files)) { mkdirSync(join(root, p, '..'), { recursive: true }); writeFileSync(join(root, p), text) }
  return root
}
const rules = (f) => f.map((x) => x.rule).sort().join(',')
const PAID = "import { paidCall } from '../../../lib/callers/callers.mjs'\nexport async function POST(caller) {\n  return paidCall(caller, { env: 'EXA_API_KEY', who: 'search', endpoint: '/search', run: async (key) => {\n    const res = await fetch('https://api.exa.ai/search', { headers: { 'x-api-key': key } })\n    return { status: res.status }\n  } })\n}\n"

try {
  // the honest shape: a paying door through paidCall, the key read only by lib/callers
  let root = tree({ 'app/api/search/route.ts': PAID, 'lib/callers/callers.mjs': "export const k = process.env.EXA_API_KEY // the one reader\n", 'app/api/search/search.test.mjs': 'process.env.EXA_API_KEY = "x"\n' })
  let f = callersFindings(root, cardOf([exa], [door('/api/search', ['EXA_API_KEY'])]))
  check('the honest shape passes (paidCall in the door, the key read in lib/callers, a test file ignored)', f.length === 0, f)

  // A — the key has one reader
  root = tree({ 'app/api/search/route.ts': PAID.replace("headers: { 'x-api-key': key }", "headers: { 'x-api-key': process.env.EXA_API_KEY }") })
  f = callersFindings(root, cardOf([exa], [door('/api/search', ['EXA_API_KEY'])]))
  check('A a door that reads process.env.EXA_API_KEY itself is refused', rules(f) === 'A', f)
  root = tree({ 'app/api/search/route.ts': PAID, 'lib/exa/key.mjs': "import { readFileSync } from 'node:fs'\nexport const key = () => readFileSync('.env.local', 'utf8').match(/^EXA_API_KEY=(.*)$/m)[1]\n" })
  f = callersFindings(root, cardOf([exa], [door('/api/search', ['EXA_API_KEY'])]))
  check('A a lib file that parses .env.local for the key is refused', rules(f) === 'A' && f[0].file === 'lib/exa/key.mjs', f)
  root = tree({ 'app/api/search/route.ts': PAID.replace('paidCall(caller', 'other(caller').replace('import { paidCall }', 'import { other }') })
  f = callersFindings(root, cardOf([exa], [door('/api/search', ['EXA_API_KEY'])]))
  check('A the env option without paidCall in the file does not count as the one reader (and B and C follow)', rules(f) === 'A,B,C', f)
  root = tree({ 'app/api/x/route.ts': 'export const k = process.env.EXA_API_KEY\n' })
  check('A a card with no paid integration leaves A silent', callersFindings(root, cardOf([{ ...exa, payer: undefined }], [])).length === 0)

  // B — the card and the code agree
  root = tree({ 'app/api/search/route.ts': 'export async function POST() { return new Response("{}") }\n' })
  f = callersFindings(root, cardOf([exa], [door('/api/search', ['EXA_API_KEY'])]))
  check('B a door the card says spends, with no paidCall in its folder, is refused', rules(f) === 'B', f)
  root = tree({ 'app/api/search/route.ts': PAID })
  f = callersFindings(root, cardOf([exa], [door('/api/search')]))
  check('B paidCall of a name the door\'s spends does not list is refused', rules(f) === 'B' && /does not list it in spends/.test(f[0].why), f)
  root = tree({ 'app/api/hidden/route.ts': PAID })
  f = callersFindings(root, cardOf([exa], []))
  check('B a door the card does not list that calls paidCall is refused', rules(f) === 'B' && /does not list calls paidCall/.test(f[0].why), f)
  root = tree({ 'app/api/search/[id]/route.ts': PAID })
  f = callersFindings(root, cardOf([exa], [door('/api/search/:id', ['EXA_API_KEY'])]))
  check('B a parameter folder [id] matches the card\'s :id', f.length === 0, f)

  // C — no silent outside call in a door
  root = tree({ 'app/api/t/route.ts': "const API = 'https://api.openai.com/v1/chat/completions'\nexport async function POST() {\n  return fetch(API, { method: 'POST' })\n}\n" })
  f = callersFindings(root, cardOf([], []))
  check('C an outside fetch through a const, no paidCall, no mark — refused', rules(f) === 'C' && f[0].line === 3, f)
  root = tree({ 'app/api/t/route.ts': "const API = 'https://api.openai.com/v1/chat/completions'\nexport async function POST() {\n  // @owner-call this element's own translation, the node's key\n  return fetch(API, { method: 'POST' })\n}\n" })
  check('C the same call marked «@owner-call <why>» on the line above passes', callersFindings(root, cardOf([], [])).length === 0)
  root = tree({ 'app/api/t/route.ts': "export async function GET() { return fetch('https://example.org/page.json') } // @free-call\n" })
  check('C a mark without its reason is no mark', rules(callersFindings(root, cardOf([], []))) === 'C')
  root = tree({ 'app/api/t/route.ts': "export async function GET(id) { return fetch(`https://api.paid.example/v1/${id}`) }\n" })
  check('C a template literal to an outside host is seen', rules(callersFindings(root, cardOf([], []))) === 'C')
  root = tree({ 'app/api/t/route.ts': "export async function GET() { return fetch('http://127.0.0.1:24680/api/node/elements') }\n" })
  check('C a call on the machine\'s loopback is not an outside call', callersFindings(root, cardOf([], [])).length === 0)
  root = tree({ 'app/api/s/s.mjs': "export const EXA_URL = 'https://api.exa.ai/search'\nconst GET_KEY = 'https://dashboard.exa.ai/api-keys'\nexport async function handle(input, caller, deps = {}) {\n  const doFetch = deps.fetch ?? fetch\n  const res = await doFetch(EXA_URL, { method: 'POST' })\n  return { reason: `get a key at ${GET_KEY}`, u: new URL(EXA_URL) }\n}\n" })
  f = callersFindings(root, cardOf([], []))
  check('C an alias of fetch (doFetch(EXA_URL)) is seen; a link in a message and new URL(…) are not calls', rules(f) === 'C' && f.length === 1 && f[0].line === 5 && /api\.exa\.ai/.test(f[0].why), f)
  root = tree({ 'app/api/a/route.ts': "import axios from 'axios'\nexport const POST = () => axios.post('https://api.paid.example/v1', {})\n" })
  check('C axios.post to an outside host is seen', rules(callersFindings(root, cardOf([], []))) === 'C')
  root = tree({ 'lib/cron/telegram.ts': "export const send = (t) => fetch(`https://api.telegram.org/bot${t}/sendMessage`)\n" })
  check('C lives in doors only: a lib helper without a paid key is not judged by C', callersFindings(root, cardOf([], [])).length === 0)
} finally {
  for (const r of trees) rmSync(r, { recursive: true, force: true })
}

console.log(failed ? `===TEST_CHECK_CALLERS_FAILED=== ${failed}` : '===TEST_CHECK_CALLERS_OK===')
process.exit(failed ? 1 : 0)
