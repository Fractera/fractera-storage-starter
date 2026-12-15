// 978: the place of one element — `GET|DELETE /media/elements/<id>`. The whole storage app runs on a temporary folder: a fake element
// holds two files and an icon set, a neighbour holds one file and an icon set, the node holds one file. Held → removed → held zero;
// the neighbour's and the node's places stay whole (the negative control); the lock and the id are checked too.
import { mkdtempSync, rmSync, existsSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const dir = mkdtempSync(join(tmpdir(), 'storage-978-'))
process.env.ELEMENT_DIR = dir
process.env.DATA_SECRET = 'test-secret-978'
process.env.NODE_ENV = 'test'
process.env.FRACTERA_ENV_FILE = join(dir, 'no-env')
process.env.AUTH_SERVICE_URL = 'http://127.0.0.1:9'

const { handle } = await import('./app.mjs')
const { elementKeyOf } = await import('./element-key.mjs')
const sharp = (await import('sharp')).default

const FAKE = 'zzfake978'
const NEIGHBOUR = 'zzneighbour978'
const NODE_KEY = { 'x-data-secret': process.env.DATA_SECRET }
const keyOf = (id) => ({ 'x-element-key': elementKeyOf(id, process.env.DATA_SECRET) })

let failed = 0
const check = (ok, what) => { console.log(`${ok ? '  ok  ' : '  FAIL'} ${what}`); if (!ok) failed++ }

async function call(method, path, headers = {}, body) {
  const r = await handle(new Request(`http://127.0.0.1${path}`, { method, headers, body }))
  let json = null
  try { json = await r.json() } catch {}
  return { status: r.status, json }
}

const png = await sharp({ create: { width: 64, height: 64, channels: 3, background: '#3366cc' } }).png().toBuffer()
async function upload(headers, name, bytes, type, visibility = 'public') {
  const form = new FormData()
  form.append('file', new Blob([bytes], { type }), name)
  form.append('visibility', visibility)
  const r = await call('POST', '/media/upload', headers, form)
  if (!r.json?.ok) throw new Error(`upload ${name}: ${r.status} ${JSON.stringify(r.json)}`)
  return r.json.item
}
async function icons(headers, mediaId) {
  const r = await call('POST', '/media/generate-icons', { ...headers, 'content-type': 'application/json' }, JSON.stringify({ media_id: mediaId }))
  if (!r.json?.ok) throw new Error(`icons: ${r.status} ${JSON.stringify(r.json)}`)
  return r.json.id
}

try {
  // The places.
  const fakePic = await upload(keyOf(FAKE), 'pic.png', png, 'image/png')
  const fakeNote = await upload(keyOf(FAKE), 'note.txt', Buffer.from('a private note of the fake element'), 'text/plain', 'private')
  const fakeSet = await icons(keyOf(FAKE), fakePic.id)
  const nbPic = await upload(keyOf(NEIGHBOUR), 'nb.png', png, 'image/png')
  const nbSet = await icons(keyOf(NEIGHBOUR), nbPic.id)
  const nodePic = await upload(NODE_KEY, 'node.png', png, 'image/png')
  const storage = (k) => join(dir, 'storage', k)

  // The lock and the id.
  check((await call('GET', `/media/elements/${FAKE}`)).status === 401, 'no key → 401')
  check((await call('DELETE', `/media/elements/${FAKE}`, keyOf(FAKE))).status === 403, 'the element\'s own key → 403')
  check((await call('GET', `/media/elements/${FAKE}`, { 'x-data-secret': 'wrong' })).status === 401, 'a wrong data key → 401')
  check((await call('GET', '/media/elements/Bad-Id', NODE_KEY)).status === 400, 'a bad id → 400')
  check((await call('DELETE', '/media/elements/node', NODE_KEY)).status === 400, 'the node → 400')

  // Held.
  const nbBefore = (await call('GET', `/media/elements/${NEIGHBOUR}`, NODE_KEY)).json
  const held = await call('GET', `/media/elements/${FAKE}`, NODE_KEY)
  check(held.status === 200 && held.json.ok && held.json.element === FAKE, 'GET → 200 {ok, element}')
  check(held.json.held.count === 3, `held: 2 files + 1 icon set = 3 (got ${held.json.held.count})`)
  check(held.json.held.bytes > png.length, `held bytes counted (${held.json.held.bytes})`)
  check(existsSync(storage(fakePic.storage_key)) && existsSync(join(dir, 'icons', fakeSet)), 'GET changed nothing on disk')

  // Removed.
  const removed = await call('DELETE', `/media/elements/${FAKE}`, NODE_KEY)
  check(removed.status === 200 && removed.json.ok, 'DELETE → 200')
  check(removed.json.removed.count === 3 && removed.json.removed.bytes === held.json.held.bytes, 'removed = what was held')
  check(!existsSync(storage(fakePic.storage_key)) && !existsSync(storage(fakeNote.storage_key)), 'the files (public and private) are gone')
  check(!existsSync(join(dir, 'icons', fakeSet)), 'the icon set folder is gone')

  // Held zero; a second delete is the same 200 with zeros.
  const after = (await call('GET', `/media/elements/${FAKE}`, NODE_KEY)).json
  check(after.held.count === 0 && after.held.bytes === 0, 'held zero after DELETE')
  const again = await call('DELETE', `/media/elements/${FAKE}`, NODE_KEY)
  check(again.status === 200 && again.json.removed.count === 0 && again.json.removed.bytes === 0, 'nothing held → 200 with zeros')
  const listFake = (await call('GET', `/media?owner=${FAKE}`, NODE_KEY)).json
  check(listFake.items.length === 0, 'no row of the fake element is listed')

  // The negative control: the neighbour and the node untouched.
  const nbAfter = (await call('GET', `/media/elements/${NEIGHBOUR}`, NODE_KEY)).json
  check(nbBefore.held.count === 2 && nbAfter.held.count === 2 && nbAfter.held.bytes === nbBefore.held.bytes, 'the neighbour\'s place is whole')
  check(existsSync(storage(nbPic.storage_key)) && existsSync(join(dir, 'icons', nbSet)), 'the neighbour\'s file and icon set are on disk')
  const all = (await call('GET', '/media', NODE_KEY)).json.items.map((i) => i.id)
  check(all.includes(nodePic.id) && all.includes(nbPic.id), 'the node\'s and the neighbour\'s rows stand')
  check(existsSync(storage(nodePic.storage_key)), 'the node\'s file is on disk')
  check(readdirSync(join(dir, 'storage')).length === 2, 'exactly two files left in storage (neighbour + node)')
} catch (e) {
  console.log(`  FAIL ${e.stack || e}`)
  failed++
} finally {
  rmSync(dir, { recursive: true, force: true })
}

console.log(failed ? `\n===ELEMENT_PLACE_FAILED=== ${failed}` : '\n===ELEMENT_PLACE_OK===')
process.exit(failed ? 1 : 0)
