// check:callers — THE GUARD OF THE CALLER CONTRACT (core step 920-3; Roma, the owner of the node, 2026-12-06, Telegram 4172: «единой
// стандарт навыки и сторожа … любой нативный шаблон работает с подписками элемента»). The words: README «Callers», skill serve-callers;
// the card's rule: the core's passport check (`payerProblems`); the code: lib/callers/callers.mjs. Three rules, read from this element's
// own card, so they hold for every native whatever its provider:
//   A. THE KEY HAS ONE READER. The env NAME of every integration of the card that declares a payer appears only in `lib/callers/` and as
//      the `env:` option of a `paidCall(` in the same file — never `process.env.<NAME>`, a `.env.local` parse or `<NAME>=` anywhere in
//      app/ or lib/ (a door that read the key itself would decide whose money it spends).
//   B. THE CARD AND THE CODE AGREE. A door whose card entry `spends` calls `paidCall(` in its folder; every `paidCall(` env of a door's
//      folder is in that door's `spends` (a door the card does not list cannot spend).
//   C. NO SILENT OUTSIDE CALL IN A DOOR. A `fetch(` to a host outside this machine in app/api/ — a literal URL or a const of one — stands
//      in a file that calls `paidCall(`, or carries on its line or the line above `@owner-call <why>` (this element's own work, paid by its
//      owner — e.g. the node's OpenAI key for its own translation) or `@free-call <why>` (no key, nothing paid); the reason is words.
// `--spoil` runs the same rules on a scratch tree with a door that breaks all three (the negative control) and expects them refused.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, sep } from 'node:path'

const EXT = 'https://fractera.ai/a2a/ext/node/v1'
const CODE = /\.(ts|tsx|mjs|js|cjs)$/
const LOOPBACK = /^(127\.0\.0\.1|localhost|\[::1\])$/
const SKIP_DIR = new Set(['node_modules', '.next', '.git'])
const rel = (root, f) => relative(root, f).split(sep).join('/')
const isTest = (f) => /\.test\.(m?js|cjs|ts)$/.test(f)
const comment = (line) => /^\s*(\/\/|\*|\/\*)/.test(line)

function* walk(dir) {
  let names = []
  try { names = readdirSync(dir) } catch { return }
  for (const n of names) {
    if (SKIP_DIR.has(n)) continue
    const p = join(dir, n)
    let st
    try { st = statSync(p) } catch { continue }
    if (st.isDirectory()) yield* walk(p)
    else if (CODE.test(n)) yield p
  }
}

const paramsOf = (card) => (card?.capabilities?.extensions ?? []).find((e) => e?.uri === EXT)?.params ?? {}
const paidEnvs = (card) => (Array.isArray(paramsOf(card).process) ? paramsOf(card).process : []).filter((p) => p?.kind === 'integration' && p.payer && /^[A-Z][A-Z0-9_]{1,63}$/.test(String(p.env ?? ''))).map((p) => p.env)
/** A card door's path → its folder under app/api (route groups `(…)` are not in a path; `:x` is a `[x]` folder). */
const folderOf = (root, path) => {
  const parts = String(path ?? '').replace(/^\/+|\/+$/g, '').split('/')
  if (parts[0] !== 'api') return null
  let dir = join(root, 'app', 'api')
  for (const seg of parts.slice(1)) {
    if (!existsSync(dir)) return null
    const names = readdirSync(dir)
    const want = seg.startsWith(':') ? names.find((n) => /^\[.+\]$/.test(n)) : names.includes(seg) ? seg : null
    if (!want) return null
    dir = join(dir, want)
  }
  return dir
}
const filesIn = (dir) => { try { return readdirSync(dir).filter((n) => CODE.test(n) && !isTest(n)).map((n) => join(dir, n)) } catch { return [] } }
const ENV_OPT = (name) => new RegExp(`env:\\s*['"\`]${name}['"\`]`)
const paidEnvsIn = (text) => [...text.matchAll(/paidCall\([\s\S]*?env:\s*['"`]([A-Z][A-Z0-9_]{1,63})['"`]/g)].map((m) => m[1])

// A call that goes out: `fetch(`, an alias of it (`doFetch(`, `deps.fetch(`), `request(`, `get(`/`post(`…, axios, got, ky — with an outside
// URL as its first argument, a literal or a const of one. A link inside a message (`${GET_KEY}`) or `new URL(…)` is not a call that goes
// out. A heuristic by design: a wrapper with another name slips past C, never past A — the key still has one reader.
const CALLEE = /(?:^|\.)(\w*fetch\w*|request|get|post|put|patch|del|delete|axios|got|ky)$/i

/** Outside hosts a file's calls reach: `{ line, host, marked }` for every call that goes out. */
function outsideFetches(text) {
  const lines = text.split('\n')
  const consts = new Map()
  for (const l of lines) {
    const m = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*['"`](https?:\/\/[^'"`/\s]+)/.exec(l)
    if (m) consts.set(m[1], m[2])
  }
  const out = []
  lines.forEach((l, i) => {
    if (comment(l)) return
    for (const m of l.matchAll(/(new\s+)?([A-Za-z_$][\w$.]*)\s*\(\s*(['"`])?([^,)]*)/g)) {
      if (m[1] || !CALLEE.test(m[2])) continue
      let url = null
      if (m[3]) url = /^(https?:\/\/[^'"`/\s]+)/.exec(m[4])?.[1] ?? null
      else { const id = /^([A-Za-z_$][\w$]*)/.exec(m[4].trim())?.[1]; if (id && consts.has(id)) url = consts.get(id) }
      if (!url) continue
      let host = ''
      try { host = new URL(url.replace(/\$\{[^}]*\}/g, 'x')).hostname } catch { continue }
      if (LOOPBACK.test(host)) continue
      const marked = [l, lines[i - 1] ?? ''].some((x) => /@(owner|free)-call\s+\S+\s+\S+\s+\S+/.test(x))
      out.push({ line: i + 1, host, marked })
    }
  })
  return out
}

/** The findings of the three rules for an element folder `root` and its card. */
export function callersFindings(root, card) {
  const found = []
  const envs = paidEnvs(card)
  // A — the key has one reader
  if (envs.length) {
    for (const top of ['app', 'lib']) {
      for (const f of walk(join(root, top))) {
        const r = rel(root, f)
        if (r.startsWith('lib/callers/') || isTest(r)) continue
        let text = ''
        try { text = readFileSync(f, 'utf8') } catch { continue }
        const callsPaid = /\bpaidCall\s*\(/.test(text)
        text.split('\n').forEach((l, i) => {
          if (comment(l)) return
          for (const name of envs) {
            if (!new RegExp(`\\b${name}\\b`).test(l)) continue
            if (callsPaid && ENV_OPT(name).test(l) && !/process\.env|\.env\.local|=\s*\(?\s*readFileSync/.test(l)) continue
            found.push({ rule: 'A', file: r, line: i + 1, why: `${name} is read past paidCall — the key of a paid integration has one reader, lib/callers (skill serve-callers)` })
          }
        })
      }
    }
  }
  // B — the card and the code agree
  const doors = Array.isArray(paramsOf(card).doors) ? paramsOf(card).doors : []
  const listed = new Map()
  for (const d of doors) {
    const dir = folderOf(root, d?.path)
    if (!dir) continue
    listed.set(dir, d)
    const spends = Array.isArray(d.spends) ? d.spends : []
    const text = filesIn(dir).map((f) => readFileSync(f, 'utf8')).join('\n')
    if (spends.length && !/\bpaidCall\s*\(/.test(text)) found.push({ rule: 'B', file: rel(root, dir), why: `the card says ${d.method ?? ''} ${d.path} spends ${spends.join(', ')}, and its folder never calls paidCall` })
    for (const name of paidEnvsIn(text)) if (!spends.includes(name)) found.push({ rule: 'B', file: rel(root, dir), why: `${d.path} pays ${name} through paidCall, and its card entry does not list it in spends` })
  }
  for (const f of walk(join(root, 'app', 'api'))) {
    if (isTest(f)) continue
    const dir = join(f, '..')
    const text = readFileSync(f, 'utf8')
    if (!listed.has(dir) && /\bpaidCall\s*\(/.test(text)) found.push({ rule: 'B', file: rel(root, f), why: 'a door the card does not list calls paidCall — name the door and what it spends in the card (npm run door:add)' })
    // C — no silent outside call in a door
    if (/\bpaidCall\s*\(/.test(text)) continue
    for (const o of outsideFetches(text)) {
      if (!o.marked) found.push({ rule: 'C', file: rel(root, f), line: o.line, why: `fetch to ${o.host} with no paidCall — a paid call goes through paidCall; this element's own work says «@owner-call <why>», a call that costs nothing «@free-call <why>»` })
    }
  }
  return found
}

function readCard(root) {
  try { return JSON.parse(readFileSync(join(root, 'OWN-SERVICE-PROPS', 'A2A-CARD.json'), 'utf8')) } catch { return null }
}

/** A scratch element that breaks all three rules — the negative control. */
function spoilTree() {
  const root = mkdtempSync(join(tmpdir(), 'check-callers-spoil-'))
  const put = (p, text) => { mkdirSync(join(root, p, '..'), { recursive: true }); writeFileSync(join(root, p), text) }
  put('app/api/probe/route.ts', "const API = 'https://api.paid-provider.example/v1'\nexport async function POST() {\n  const r = await fetch(API, { headers: { 'x-api-key': process.env.PROBE_API_KEY ?? '' } })\n  return r\n}\n")
  put('app/api/sneaky/route.ts', "import { paidCall } from '../../../lib/callers/callers.mjs'\nexport async function POST() { return paidCall({ kind: 'node' }, { env: 'PROBE_API_KEY', run: async () => ({}) }) }\n")
  const card = { capabilities: { extensions: [{ uri: EXT, params: {
    process: [{ kind: 'integration', what: 'probe', service: 'paid-provider.example', env: 'PROBE_API_KEY', keys: 'https://paid-provider.example/keys', payer: 'caller' }],
    doors: [{ skill: 'probe', protocol: 'http', method: 'POST', path: '/api/probe', key: 'node-key', spends: ['PROBE_API_KEY'] }],
  } }] } }
  return { root, card }
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].split(sep).join('/').split('/').pop())
if (isMain) {
  if (process.argv.includes('--spoil')) {
    const { root, card } = spoilTree()
    try {
      const f = callersFindings(root, card)
      const rules = new Set(f.map((x) => x.rule))
      const caught = rules.has('A') && rules.has('B') && rules.has('C')
      console.log(caught ? `===CALLERS_SPOIL_OK=== the probe broke A, B and C and all three were refused (${f.length} findings)` : `===CALLERS_SPOIL_FAILED=== refused only: ${[...rules].join(', ') || 'nothing'}`)
      process.exit(caught ? 0 : 1)
    } finally { rmSync(root, { recursive: true, force: true }) }
  }
  const root = process.cwd()
  const card = readCard(root)
  if (!card) { console.log('===CALLERS_FAILED=== OWN-SERVICE-PROPS/A2A-CARD.json does not read'); process.exit(1) }
  const f = callersFindings(root, card)
  for (const x of f) console.log(`  ✗ ${x.rule} ${x.file}${x.line ? `:${x.line}` : ''} — ${x.why}`)
  if (f.length) { console.log(`===CALLERS_FAILED=== ${f.length} — the caller contract (README «Callers», skill serve-callers)`); process.exit(1) }
  console.log(`===CALLERS_OK=== paid integrations: ${paidEnvs(card).length}; every key read by lib/callers alone, the card and the code agree, no silent outside call in a door`)
}
