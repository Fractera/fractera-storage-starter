// THE PERSON'S HANDS (core step 761-16d). A step only your person may do — a password, a sign-in, a code, a /start, an irreversible click:
//   npm run ask-person -- "<what to do, in the person's language>" [--href </ru/…|https://…>] [--why "<why only they>"] [--hint "<what may pop up and what to press>"]
//   npm run ask-person -- list        your open requests (SHOWN to the person now, or queued) and your open checklists
//   npm run ask-person -- checklist "<title>" --step "<step 1>" --step "<step 2>" …   core step 945 (the owner of the node, 2026-12-10:
//     «это принцип связанных карточек»): several linked steps are ONE checklist — it prints its id; then the card of the step that can be
//     done now: npm run ask-person -- --checklist <id> --step <n> "<the card's words>" …; the card carries the checklist (✅ done, 🔴 not
//     yet, «шаг N из M»); the next card in your next answer, after this one is checked done
//   npm run ask-person -- checklist-done <id> <n>   a step done without a card (you did it yourself)
//   npm run ask-person -- drop <id>   take your request back
//   npm run ask-person -- done <id> | again <id> "<what is wrong>"   893: the person's «Я выполнил — проверить» only claims the card
//     («Проверяю…») and wakes you — check by effect, then close it (done) or give it back with what is wrong (again)
//   npm run ask-person -- done <id>   your person answered «Готово · <id>» in Telegram (it came to you as their message): close it
//   [--copy "<a command they paste>"]  the window and the Telegram message show it apart, with a copy button (core 761-16b, 764-a)
//   [--answer]  core step 901: the card's window has a text field, a voice button and a clip for photos and documents — the person's
//               answer (text, files or both) comes back in your wake line (person-done); the files lie in your own data folder
//               (data/services/<your id>/person-files/<card>/), each named by its absolute path — open them with your Read tool
//   [--secret <NAME> --where <https://…>]  a key of your own account: a masked field in the window, the core writes it into your key file
//   [--secret <NAME> --for <native id> --where <https://…>]  core step 920: YOUR key for a native you call (its 412 no_caller_key names
//                this command): the core writes it into that native's vault, your own cell — no restart of anybody
//                                          and restarts you; you get «saved, ends …a1b2», never the value (core step 768)
// The core shows it as an orange window at the bottom of every page of the node's panel, naming this element, until the person
// presses «Готово»; that press wakes YOU with `⟦node · person-done · <this element> · HH:MM⟧`: check the result yourself, then go on.
// The owner, 2026-11-16: «уведомление на экране которое невозможно пропустить … и подтвердить о его завершении»; «лучше показывать
// снизу»; «все элементы … получают обновления связанные с работой новых подсказок». Never a line in the chat instead.
// 🔒 The core is reached on loopback, its port asked from the node (NODE_DOMAIN_FILE → logs/runtime.json), with the node key — as ask-core.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const root = process.cwd()
const fail = (msg) => { console.error(`===ASK_PERSON_FAILED=== ${msg}`); process.exit(1) }

function envFile() {
  const out = {}
  try {
    for (const line of readFileSync(join(root, '.env.local'), 'utf8').split(/\r?\n/)) {
      const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/)
      if (m) out[m[1]] = m[2].trim()
    }
  } catch { /* no file — the process environment only */ }
  return out
}
const env = { ...envFile(), ...process.env }

function ownId() {
  try {
    const id = JSON.parse(readFileSync(join(root, 'OWN-SERVICE-PROPS', 'OWN-SERVICE-PROPS.json'), 'utf8')).id
    if (typeof id === 'string' && id) return id
  } catch { /* no passport */ }
  return env.ITEM_ID?.trim() || null
}

function coreUrl() {
  const domainFile = env.NODE_DOMAIN_FILE?.trim()
  if (domainFile) {
    try {
      const rt = JSON.parse(readFileSync(join(dirname(dirname(domainFile)), 'logs', 'runtime.json'), 'utf8'))
      if (Number.isInteger(rt.port)) return `http://${typeof rt.hostname === 'string' && rt.hostname ? rt.hostname : 'localhost'}:${rt.port}`
    } catch { /* the node did not say its port */ }
  }
  const a = env.ARCHITECT_URL?.trim()
  return a && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(a) ? a.replace(/\/+$/, '') : null
}

const args = process.argv.slice(2)
const flag = (name) => { const i = args.indexOf(name); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v ?? null }
const has = (name) => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true }
const id = ownId()
const core = coreUrl()
const key = env.SETTINGS_SECRET?.trim()
if (!id) fail('this element has no id (OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json → id)')
if (!core || !key) fail('the core is unknown here (NODE_DOMAIN_FILE → logs/runtime.json, SETTINGS_SECRET in .env.local)')

let body
if (args[0] === 'list') body = { from: id, list: true }
else if (args[0] === 'checklist') {
  // core step 945: the steps in their order — the first is the one the others need
  const steps = []
  for (let v = flag('--step'); v != null; v = flag('--step')) steps.push(v)
  const title = args.slice(1).join(' ').trim()
  if (!title || steps.length < 2) fail('ask-person -- checklist "<title>" --step "<step 1>" --step "<step 2>" … — two or more steps; one step is one card')
  body = { from: id, checklist: { title, steps } }
}
else if (args[0] === 'checklist-done') body = { from: id, checklistDone: { id: args[1] ?? '', step: Number(args[2]) } }
else if (args[0] === 'drop') body = { from: id, drop: args[1] ?? '' }
else if (args[0] === 'done') body = { from: id, done: (/([a-f0-9]{8})\b/.exec(args.slice(1).join(' '))?.[1]) ?? '' }
// 893-3 (core step; the owner of the node, 2026-12-02: only a checked success closes a card): you checked and the act is NOT done — the card
// shows your words and waits for the person again
else if (args[0] === 'again') body = { from: id, again: args[1] ?? '', why_again: args.slice(2).join(' ') }
else {
  const href = flag('--href'); const why = flag('--why'); const hint = flag('--hint'); const copy = flag('--copy')
  // core step 768: a key of your own account — the person types it in the window's masked field; it goes straight into your key file
  const secretName = flag('--secret'); const where = flag('--where'); const forNative = flag('--for')
  if (forNative && !secretName) fail('--for <native id> goes with --secret <NAME>: the key of yours that native needs')
  // core step 901: the person answers in the card's window — text, voice or files
  const answer = has('--answer')
  // core step 945: the card of a step of your checklist
  const checklistId = flag('--checklist'); const step = flag('--step')
  if (checklistId && !step) fail('--checklist <id> goes with --step <n>: the card of that step')
  const text = args.join(' ').replace(/\s+/g, ' ').trim()
  if (!text) fail('ask-person -- "<what to do, in the person\'s language>" [--href …] [--why …] [--hint …]')
  body = { from: id, text, href, why, hint, copy, ...(answer ? { answer: true } : {}), ...(checklistId ? { checklistId, step: Number(step) } : {}), ...(secretName ? { secret: { name: secretName, ...(where ? { where } : {}), ...(forNative ? { for: forNative } : {}) } } : {}) }
}
try {
  const r = await fetch(`${core}/api/node/person-asks`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-node-key': key },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  })
  const b = await r.json().catch(() => ({}))
  if (!b.ok) fail(`the core answered ${r.status}: ${b.reason ?? 'no reason'}`)
  if (body.list) {
    console.log(b.asks?.length ? b.asks.map((a) => `${a.id} · ${String(a.at).slice(11, 16)} UTC · ${a.queued ? 'queued' : 'SHOWN'} · ${a.text}`).join('\n') : 'no open requests')
    for (const l of b.checklists ?? []) console.log(`checklist ${l.id} «${l.title}»: ${l.steps.map((x, i) => `${x.doneAt ? '✅' : '🔴'} ${i + 1}. ${x.text}${x.card ? ` [${x.card}]` : ''}`).join(' · ')}`)
  }
  else if (body.checklist) console.log(`===CHECKLIST=== ${b.checklist} «${b.title}» — ${(b.steps ?? []).map((x, i) => `${i + 1}. ${x}`).join(' · ')}. Now ONE card — the step that can be done now: npm run ask-person -- --checklist ${b.checklist} --step 1 "<the card's words>" … It carries the checklist (✅/🔴, «шаг 1 из ${(b.steps ?? []).length}»); the next card in your next answer, after this one is checked done. Never all the cards at once.`)
  else if (body.checklistDone) console.log(`===STEP_DONE=== ${body.checklistDone.id} step ${body.checklistDone.step} ✅ — the next card carries it`)
  // core step 945 (the owner of the node: «один ответ одна задача с кнопкой»): the person sees ONE card of yours at a time
  else if (b.queued) console.log(`===ASK_QUEUED=== ${b.id} — your person sees ONE card of yours at a time, and now it is ${b.front ? `«${b.front.text}» (${b.front.id})` : 'one that waits for another first'}; this one waits unseen and unsent and comes by itself right after it closes. In your answer name only that first task — never a list of tasks. Not needed any more — npm run ask-person -- drop ${b.id}.`)
  else if (body.drop !== undefined) console.log(`===ASK_DROPPED=== ${body.drop}`)
  else if (body.again !== undefined) console.log(`===ASK_AGAIN=== ${body.again} — the card shows your words and waits for the person again`)
  else if (body.done !== undefined) console.log(b.done ? `===ASK_DONE=== ${body.done} — closed; check the result yourself, then go on` : `===ASK_ALREADY=== ${body.done} was closed in the panel already — tell your person it was done`)
  else if (body.secret?.for) console.log(`===ASK_PUT=== ${b.id} — a window with a masked field for ${body.secret.name}, for «${body.secret.for}»: the person's «Сохранить» writes it into that native's vault, your own cell — nothing restarts, the native reads it at your next call — and wakes you (person-done); you never see the value. Say one line to your person that the window waits.`)
  else if (body.secret) console.log(`===ASK_PUT=== ${b.id} — a window with a masked field for ${body.secret.name}, naming this element; the person's «Сохранить» writes it into your key file, restarts you and wakes you (person-done) — you never see the value.${b.telegram ? ' Telegram got the request with the button «Ввести здесь, в Telegram» (a masked form over the chat) when the node has its https address.' : ''} Say one line to your person that the window waits for them.`)
  else console.log(`===ASK_PUT=== ${b.id} — a card naming this element: the orange window of the panel and the Pult's «Ждёт подтверждения»${b.telegram ? ', and a Telegram message with «📲 Открыть»' : ''}${body.answer ? (b.answer ? ', with a field for the answer (text, voice, files) — it comes back in your wake line' : ' — ⚠ the core is older and took it WITHOUT the answer field: ask the person in your chat instead') : ''}. Their «Я выполнил — проверить» only claims it («Проверяю…») and wakes you (person-done): check by effect, then npm run ask-person -- done ${b.id} or again ${b.id} "<what is wrong>". Say one line to your person that the card waits for them.`)
} catch (e) {
  fail(`the core did not answer at ${core} — ${e instanceof Error ? e.message : e}`)
}
