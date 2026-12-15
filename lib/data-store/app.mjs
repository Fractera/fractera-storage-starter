// 550: объектное хранилище узла — медиа прежнего слоя данных: `/health` без ключа → только с этой машины → ключ или
// сессия → право по классу → `/media/*` → `/capabilities`. Замок тот же, что у базы данных (`auth.mjs` дословно общий):
// база пересылает сюда прежние адреса `/media/*` вместе с ключом и кукой, и ответ обязан быть тем же.
//
// 🔒 ОДИН ЭКЗЕМПЛЯР НА ПРОЦЕСС (`globalThis`): сборщик кладёт этот модуль в каждый маршрут, и без общей копии каждый
// открыл бы свою базу и повторил бы разовую починку имён при старте.
import { createApp, dispatch, listRoutes } from './express-shim.mjs'
import { onlyFromThisMachine, requireAuth, requireCapability, elementMayUse, PRIVILEGED_ROLES } from './auth.mjs'
import { registerMedia } from './media.mjs'

function build() {
  const app = createApp()

  // ── GET /health — no auth ──
  app.get('/health', (_req, res) => res.json({ ok: true }))

  app.use(onlyFromThisMachine)
  // 978: the place of one element (`/media/elements/<id>`) opens to the node data key only — never to an element key (403), a
  // session, the no-auth mode or no key (401). It stands before the common lock, so the no-auth mode cannot open it.
  app.use((req, res, next) => {
    if (!/^\/media\/elements(\/|$)/i.test(req.path)) return next()
    const secret = process.env.DATA_SECRET
    if (secret && req.headers['x-data-secret'] === secret) return next()
    if (req.headers['x-element-key']) {
      return res.status(403).json({ ok: false, error: 'not-for-an-element', reason: 'the place of an element opens to the node data key only' })
    }
    return res.status(401).json({ ok: false, error: 'node-data-key-required', reason: 'X-Data-Secret of the node' })
  })
  app.use(requireAuth)
  app.use(requireCapability)
  // 654-2: the element's own key opens the media doors — on its own records and the node's public ones (`media.mjs`), and the
  // description of this element; nothing else here is the node's.
  app.use(elementMayUse((req) => /^\/media(\/|$)/i.test(req.path) || /^\/capabilities\/?$/i.test(req.path)))

  registerMedia(app)

  // ── GET /capabilities — элемент описывает СЕБЯ САМ: список порождается из зарегистрированных маршрутов, ключей нет.
  app.get('/capabilities', (req, res) => {
    res.json({
      service: 'fractera-storage',
      generatedAt: new Date().toISOString(),
      auth: {
        machine: { header: 'x-data-secret', identity: 'x-agent-identity (optional)' },
        // 654-2: an element's own key — its own records and the node's public ones; a private file only on ?private=1.
        element: { header: 'x-element-key', value: '<element id>.<mac>', opens: '/media/* on its own records and the node\'s public ones' },
        human: { cookie: true, requiredRoles: [...PRIVILEGED_ROLES] },
      },
      limits: { uploadBytes: 200 * 1024 * 1024 },
      routes: listRoutes(app),
    })
  })

  return app
}

export function storageApp() {
  globalThis.__fracteraStorageApp ??= build()
  return globalThis.__fracteraStorageApp
}

/** Обработчик маршрута Next: весь запрос — в двери хранилища. */
export async function handle(request) {
  return dispatch(storageApp(), request)
}
