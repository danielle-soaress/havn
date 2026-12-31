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
          pitch: resolve(import.meta.dirname, 'pitch.html'),
          about: resolve(import.meta.dirname, 'about.html'),
          contribute: resolve(import.meta.dirname, 'contribute.html'),
          use: resolve(import.meta.dirname, 'use.html'),
          'sign-in': resolve(import.meta.dirname, 'sign-in.html'),
          'organization-sign-up': resolve(import.meta.dirname, 'organization-sign-up.html'),
          'demo-sign-up': resolve(import.meta.dirname, 'demo-sign-up.html'),
          'monitoring-center': resolve(import.meta.dirname, 'monitoring-center.html'),
          node: resolve(import.meta.dirname, 'node.html'),
        },
      },
    },
  }
})
