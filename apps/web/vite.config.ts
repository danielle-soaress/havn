import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

// Every environment except prod is kept out of search engines (ADR-019).
function noindexOutsideProd(appEnv: string): Plugin {
  return {
    name: 'havn-noindex',
    transformIndexHtml(html) {
      if (appEnv === 'prod') return html
      return html.replace(
        '</head>',
        '    <meta name="robots" content="noindex, nofollow" />\n  </head>',
      )
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')

  return {
    base: env.VITE_BASE_PATH || '/',
    plugins: [react(), noindexOutsideProd(env.VITE_APP_ENV || 'local')],
    build: {
      // One entry per page: each page only downloads its own code (ADR-001).
      rollupOptions: {
        input: {
          landing: resolve(import.meta.dirname, 'index.html'),
          'monitoring-center': resolve(import.meta.dirname, 'monitoring-center.html'),
          node: resolve(import.meta.dirname, 'node.html'),
        },
      },
    },
  }
})
