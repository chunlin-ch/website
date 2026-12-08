import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { getPageMetadata, pageMetadata } from './src/data/pageMetadata'

function escapeAttribute(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
}

function renderPageMetadata(html: string, path: string) {
  const { title, description, canonical } = getPageMetadata(path)
  return html.replace(
    /<!-- page metadata -->[\s\S]*?<!-- end page metadata -->/,
    [
      '<!-- page metadata -->',
      `<title>${escapeAttribute(title)}</title>`,
      `<meta name="description" content="${escapeAttribute(description)}">`,
      '<meta property="og:type" content="website">',
      '<meta property="og:locale" content="zh_CN">',
      `<meta property="og:title" content="${escapeAttribute(title)}">`,
      `<meta property="og:description" content="${escapeAttribute(description)}">`,
      `<meta property="og:url" content="${canonical}">`,
      `<link rel="canonical" href="${canonical}">`,
      '<!-- end page metadata -->',
    ].join('\n  '),
  )
}

function siteMetadata(): Plugin {
  return {
    name: 'site-metadata',
    transformIndexHtml(html, context) {
      const path = context.originalUrl?.split('?')[0] ?? '/'
      return renderPageMetadata(html, path === '/index.html' ? '/' : path)
    },
    async writeBundle({ dir }) {
      if (!dir) throw new Error('Expected a directory for the website build')
      const html = await readFile(resolve(dir, 'index.html'), 'utf8')
      await Promise.all(Object.keys(pageMetadata).filter((path) => path !== '/').map(async (path) => {
        const output = resolve(dir, `.${path}index.html`)
        await mkdir(dirname(output), { recursive: true })
        await writeFile(output, renderPageMetadata(html, path))
      }))
    },
  }
}

export default defineConfig({
  plugins: [react(), siteMetadata()],
})
