import { fileURLToPath } from 'node:url'
import { defineConfig, type Connect, type Plugin } from 'vite'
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

export default defineConfig({
  plugins: [appRoutes(), react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        landing: `${root}index.html`,
        app: `${root}app/index.html`,
      },
    },
  },
})
