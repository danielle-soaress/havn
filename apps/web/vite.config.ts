import { basename, resolve } from 'node:path'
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

const sitePages = ['index.html', 'pitch.html', 'about.html', 'contribute.html', 'use.html']

function readySitePages(base: string): Plugin {
  return {
    name: 'havn-ready-site-pages',
    transformIndexHtml: {
      order: 'post',
      handler(html, { filename }) {
        if (!sitePages.includes(basename(filename))) return html
        const nextPages = [base, ...sitePages.slice(1).map((page) => base + page)]
        return {
          html: html.replaceAll('<script type="module"', '<script type="module" blocking="render"'),
          tags: [
            {
              tag: 'script',
              attrs: { type: 'speculationrules' },
              children: JSON.stringify({ prerender: [{ where: { href_matches: nextPages }, eagerness: 'moderate' }] }),
              injectTo: 'head',
            },
          ],
        }
      },
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const base = env.VITE_BASE_PATH || '/'

  return {
    base,
    plugins: [react(), tailwindcss(), noindexOutsideProd(env.VITE_APP_ENV || 'local'), readySitePages(base)],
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
