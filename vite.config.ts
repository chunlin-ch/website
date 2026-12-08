import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
// @ts-expect-error plain ESM helper without types
import { loadProfile, renderMarkdown, renderLlmsTxt, renderJsonLd, renderStaticHtml, renderRobots, renderSitemap } from './scripts/agent-content.mjs'

// Makes the site agent-friendly: prerendered semantic HTML + JSON-LD in index.html,
// and /llms.txt, /index.md, /zh/index.md, /profile.json, /robots.txt, /sitemap.xml at build time.
function agentFriendly(): Plugin {
  return {
    name: 'agent-friendly',
    transformIndexHtml(html) {
      const p = loadProfile()
      const ld = JSON.stringify(renderJsonLd(p)).replace(/</g, '\\u003c')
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
