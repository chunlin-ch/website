# Interactive & agent features (2026-12)

| # | Feature | Where |
|---|---------|-------|
| 1 | `curl chunlin.ch` ANSI business card (`?lang=zh`, `?color=0`) | `functions/index.ts`, `shared/card.ts` |
| 2 | `ask` — grounded Q&A with `[n]` citations (terminal + `/api/ask`) | `functions/api/ask.ts`, `shared/ask.ts`, `shared/profile-index.ts` |
| 3 | MCP server (read-only, Streamable HTTP) at `/mcp` | `functions/mcp.ts` |
| 4 | Live status strip (PaperDaily counts + newest explainer) | `functions/api/now.ts`, `shared/live.ts`, `src/term/StatusBar.tsx` |
| 5 | `git log` style Log section with tag filter | `src/Home.tsx` (`Log`), `profile.json → log` |
| 6 | Share cards 1200×630 (`/og/*.png`), per-project links `/p/<id>` | `scripts/og.mjs` (`npm run og`), `functions/p/[id].ts` |
| 7 | `pitch` — one at-bat on the mound | `src/term/pitch.ts` |
| 8 | `globe` — ASCII globe with FieldNotes' 12 visits | `src/term/Globe.tsx`, `profile.json → fieldnotes`, `src/content/landmask.json` |
| 9 | First-visit boot sequence (once, skippable, off for reduced motion; `boot` replays) | `src/term/Boot.tsx` |
| 10 | `theme default|amber|green` CRT phosphor themes | `src/term/theme.ts`, `src/index.css` |

## Turning on LLM answers for `ask`

Without a binding, `/api/ask` returns an extractive answer (the best-matching profile entries, cited).
For written answers, add a Workers AI binding in the Cloudflare dashboard:
Workers & Pages → chunlin-ch → Settings → Bindings → Add → Workers AI, variable name `AI`.
Optional env var `ASK_MODEL` (default `@cf/meta/llama-3.3-70b-instruct-fp8-fast`).

## Editing content

- Everything comes from `src/content/profile.json`. Add life updates to `log` (date, tag, msg {en, zh}, url).
- After changing project names/descriptions, run `npm run og` locally (needs a CJK font) and commit `public/og/`.

## Local test with functions

    npm run build && npx wrangler pages dev dist
