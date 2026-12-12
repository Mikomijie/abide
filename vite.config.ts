import type { IncomingMessage } from 'node:http'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const root = fileURLToPath(new URL('.', import.meta.url))

/** /app and /app/anything (not files) serve the app shell, in dev and preview. Vercel does the same via vercel.json. */
function appRoutes(): Plugin {
  const rewrite: Connect.NextHandleFunction = (req, _res, next) => {
    const path = (req.url ?? '').split('?')[0] ?? ''
    if ((path === '/app' || path.startsWith('/app/')) && !path.slice(5).includes('.')) req.url = '/app/index.html'
    next()
  }
  return {
    name: 'abide-app-routes',
    configureServer: (server) => void server.middlewares.use(rewrite),
    configurePreviewServer: (server) => void server.middlewares.use(rewrite),
  }
}

async function bodyOf(req: IncomingMessage) {
  const parts: Buffer[] = []
  for await (const part of req) parts.push(part as Buffer)
  return Buffer.concat(parts)
}

/** Runs the Vercel functions in /api during `npm run dev`, with .env.local loaded for the server only. */
function localApi(): Plugin {
  return {
    name: 'abide-local-api',
    configureServer(server) {
      for (const [name, value] of Object.entries(loadEnv('development', root, ''))) process.env[name] ??= value
      server.middlewares.use((req, res, next) => {
        const name = /^\/api\/([a-z][a-z-]*)(?:\?|$)/.exec(req.url ?? '')?.[1]
        if (!name) return next()
        void (async () => {
          try {
            if (req.method !== 'POST') return void res.writeHead(405).end()
            const { POST } = (await server.ssrLoadModule(`/api/${name}.ts`)) as { POST: (r: Request) => Promise<Response> }
            const headers = { authorization: req.headers.authorization ?? '', 'content-type': 'application/json' }
            const reply = await POST(new Request(`http://localhost${req.url}`, { method: 'POST', headers, body: await bodyOf(req) }))
            res.writeHead(reply.status, Object.fromEntries(reply.headers)).end(await reply.text())
          } catch (error) {
            server.config.logger.error(`/api/${name} failed: ${error instanceof Error ? error.message : 'unknown'}`)
            res.writeHead(500, { 'Content-Type': 'application/json' }).end('{"error":"failed"}')
          }
        })()
      })
    },
  }
}

export default defineConfig({
  plugins: [
    // Share cards need a full address. Vercel names the production one at build time.
    {
      name: 'site-url',
      transformIndexHtml: (html) =>
        html.replaceAll('%SITE_URL%', process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : ''),
    },appRoutes(), localApi(), react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        landing: `${root}index.html`,
        app: `${root}app/index.html`,
      },
    },
  },
})
