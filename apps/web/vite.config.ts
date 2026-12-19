import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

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

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')

  return {
    base: env.VITE_BASE_PATH || '/',
    plugins: [react(), tailwindcss(), noindexOutsideProd(env.VITE_APP_ENV || 'local')],
    resolve: {
      alias: { '@': resolve(import.meta.dirname, 'src') },
    },
    build: {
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
