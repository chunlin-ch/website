import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { getPageMetadata, pageMetadata, siteOrigin } from './src/data/pageMetadata'
// @ts-expect-error plain ESM helper without types
import { loadProfile, renderMarkdown, renderLlmsTxt, renderJsonLd, renderStaticHtml, renderRobots, renderSitemap } from './scripts/agent-content.mjs'

// Makes the site agent-friendly: prerendered semantic HTML + JSON-LD in index.html,
// and /llms.txt, /index.md, /zh/index.md, /profile.json, /robots.txt, /sitemap.xml at build time.
const escapeHtml = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

function renderSubpage(html: string, metadata: NonNullable<ReturnType<typeof getPageMetadata>>) {
  const title = escapeHtml(metadata.title)
  const description = escapeHtml(metadata.description)
  const image = `${siteOrigin}/og/home-zh.png`
  const content = `<main id="prerender" class="prerender"><h1>${title}</h1><p>${description}</p><p><a href="/">返回首页</a></p></main>`
  return html
    .replace('<html lang="en">', '<html lang="zh-CN">')
    .replace(/<!-- page metadata -->[\s\S]*?<!-- end page metadata -->/, [
      '<!-- page metadata -->',
      `<title>${title}</title>`,
      `<meta name="description" content="${description}">`,
      '<meta name="author" content="Chen Chunlin">',
      '<meta name="theme-color" content="#0b0b0d">',
      '<link rel="icon" type="image/svg+xml" href="/icon.svg">',
      `<link rel="canonical" href="${metadata.canonical}">`,
      '<meta property="og:type" content="website">',
      '<meta property="og:locale" content="zh_CN">',
      `<meta property="og:title" content="${title}">`,
      `<meta property="og:description" content="${description}">`,
      `<meta property="og:url" content="${metadata.canonical}">`,
      `<meta property="og:image" content="${image}">`,
      '<meta name="twitter:card" content="summary_large_image">',
      `<meta name="twitter:title" content="${title}">`,
      `<meta name="twitter:image" content="${image}">`,
      '<!-- end page metadata -->',
    ].join('\n  '))
    .replace(/<!--jsonld-->|<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
    .replace(/<!--prerender-->|<main id="prerender"[\s\S]*?<\/main>/, content)
}

function agentFriendly(): Plugin {
  return {
    name: 'agent-friendly',
    transformIndexHtml(html, context) {
      const p = loadProfile()
      const ld = JSON.stringify(renderJsonLd(p)).replace(/</g, '\\u003c')
      const path = context.originalUrl?.split('?')[0] ?? '/'
      const metadata = path !== '/' && getPageMetadata(path)
      if (metadata) return renderSubpage(html, metadata)
      return html
        .replace('<!--jsonld-->', `<script type="application/ld+json">${ld}</script>`)
        .replace('<!--prerender-->', renderStaticHtml(p))
    },
    generateBundle() {
      const p = loadProfile()
      const files: Record<string, string> = {
        'llms.txt': renderLlmsTxt(p),
        'index.md': renderMarkdown(p, 'en'),
        'zh/index.md': renderMarkdown(p, 'zh'),
        'profile.json': JSON.stringify(renderJsonLd(p), null, 2),
        'robots.txt': renderRobots(p),
        'sitemap.xml': renderSitemap(p),
      }
      for (const [fileName, source] of Object.entries(files)) this.emitFile({ type: 'asset', fileName, source })
    },
    async writeBundle({ dir }) {
      if (!dir) return
      const html = await readFile(resolve(dir, 'index.html'), 'utf8')
      await Promise.all(Object.keys(pageMetadata).filter((path) => path !== '/').map(async (path) => {
        const metadata = getPageMetadata(path)
        if (!metadata) return
        const output = resolve(dir, `.${path}index.html`)
        await mkdir(dirname(output), { recursive: true })
        await writeFile(output, renderSubpage(html, metadata))
      }))
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const p = loadProfile()
        const map: Record<string, [string, string]> = {
          '/llms.txt': ['text/plain; charset=utf-8', renderLlmsTxt(p)],
          '/index.md': ['text/markdown; charset=utf-8', renderMarkdown(p, 'en')],
          '/zh/index.md': ['text/markdown; charset=utf-8', renderMarkdown(p, 'zh')],
          '/profile.json': ['application/ld+json', JSON.stringify(renderJsonLd(p), null, 2)],
        }
        const hit = req.url && map[req.url]
        if (!hit) return next()
        res.setHeader('Content-Type', hit[0])
        res.end(hit[1])
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), agentFriendly()],
  build: {
    rollupOptions: {
      output: { manualChunks: { leaflet: ['leaflet', 'react-leaflet'] } },
    },
  },
})
