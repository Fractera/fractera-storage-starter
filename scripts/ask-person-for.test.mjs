// Samples of `npm run ask-person -- … --secret <NAME> --for <native>` (core step 920-6): the key of this element for a native it calls
// travels to the core as `secret.for`; a plain key keeps no `for`; `--for` without `--secret` is refused. A stub core on the loopback.
// `npm run test:ask-person-for`; exit code 1 on any miss.
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` — ${String(JSON.stringify(got)).slice(0, 400)}`}`); if (!ok) failed++ }
const SCRIPT = resolve(import.meta.dirname, 'ask-person.mjs')
const cwd = mkdtempSync(join(tmpdir(), 'ask-person-for-'))   // no .env.local here: the process environment only
const bodies = []
const core = createServer((req, res) => {
  let raw = ''
  req.on('data', (c) => { raw += c })
  req.on('end', () => {
    bodies.push({ key: req.headers['x-node-key'], body: JSON.parse(raw || '{}') })
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ ok: true, id: 'abcd1234', telegram: false }))
  })
})
await new Promise((ok) => core.listen(0, '127.0.0.1', ok))
const env = { PATH: process.env.PATH, ARCHITECT_URL: `http://127.0.0.1:${core.address().port}`, SETTINGS_SECRET: 'abc12.own-key', ITEM_ID: 'abc12' }
const run = (args) => new Promise((done) => {
  const p = spawn(process.execPath, [SCRIPT, ...args], { cwd, env })
  let out = ''
  p.stdout.on('data', (c) => { out += c }); p.stderr.on('data', (c) => { out += c })
  p.on('close', (code) => done({ code, out }))
})

try {
  let r = await run(['Введите свой ключ Exa для поиска', '--secret', 'EXA_API_KEY', '--for', 'exa', '--where', 'https://dashboard.exa.ai/api-keys'])
  const b = bodies.at(-1)?.body
  check('--for: the body carries secret { name, where, for }', r.code === 0 && b?.secret?.name === 'EXA_API_KEY' && b.secret.for === 'exa' && b.secret.where === 'https://dashboard.exa.ai/api-keys' && b.from === 'abc12', { r, b })
  check('--for: the element\'s own key went in X-Node-Key', bodies.at(-1)?.key === 'abc12.own-key')
  check('--for: the agent hears the vault of «exa», nothing restarts', /for «exa»/.test(r.out) && /vault, your own cell/.test(r.out) && /nothing restarts/.test(r.out), r.out)
  r = await run(['Ваш ключ', '--secret', 'EXA_API_KEY'])
  check('negative control: a plain --secret keeps no for and still says «your key file»', r.code === 0 && !('for' in (bodies.at(-1)?.body?.secret ?? {})) && /your key file/.test(r.out), { r, b: bodies.at(-1)?.body })
  const before = bodies.length
  r = await run(['Ключ', '--for', 'exa'])
  check('--for without --secret: refused, nothing sent', r.code === 1 && /--for <native id> goes with --secret/.test(r.out) && bodies.length === before, r)
} finally {
  core.close()
  rmSync(cwd, { recursive: true, force: true })
}

console.log(failed ? `===TEST_ASK_PERSON_FOR_FAILED=== ${failed}` : '===TEST_ASK_PERSON_FOR_OK===')
process.exit(failed ? 1 : 0)
