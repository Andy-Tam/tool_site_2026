# AGENTS.md — tool_site_2026

## ⚠️ Pre-coding requirement

**Before writing or modifying any code, you MUST read `@CODE_STANDARDS.md` in the repository root.** It contains absolute prohibitions and style rules that prevent repeated AI mistakes.

## Quick commands

| Action | Command |
|---|---|
| Install deps | `cd frontend && npm install` |
| Run frontend | `npm run dev` (vite, dev server) |
| Frontend test | `npm run test` (vitest run, from frontend dir) |
| Lint | `npm run lint` (oxlint, from frontend dir) |
| Type check | `npx tsc -b` (from frontend dir) |
| Build | `npm run build` (`tsc -b && vite build && node scripts/prerender.mjs` — per-route SEO HTML + sitemap + robots; see DEPLOYMENT.md) |

## Project shape

- `frontend/` — React 19 + Vite + MUI v9 SPA. Entry: `src/main.tsx`. Structure mirrors blog_site_2026: `src/components`, `src/config` (locale / tools registry / routes), `src/hooks`, `src/pages` (tools under `pages/tools/`, PDF tools under `pages/tools/pdf/`, footer pages under `pages/footer/`), `src/utils`.
- **No backend.** Every tool runs 100% client-side. NestJS may be added later only if a tool genuinely needs server processing, and only with the owner's approval.

## Framework quirks

- **ESM only**: `package.json` has `"type": "module"`. Frontend relative imports have **no** `.js` suffix (bundler module resolution, same as blog_site_2026 frontend).
- **PDF libraries**: pdf-lib for editing/creating PDFs, pdfjs-dist (v6) for rendering and text extraction. Worker is wired via `pdfjs-dist/build/pdf.worker.min.mjs?url` in `src/utils/pdf.ts`; pdfjs is dynamically imported there so the homepage bundle stays light. Tool pages are `React.lazy` in `src/config/routes.tsx`.
- **Testing**: Vitest (not Jest). Use `vi.fn()` for mocks, not `jest.fn()`. Pure logic lives in `src/utils/` with colocated `*.test.ts` files.
- **Styling**: MUI `sx` prop only. No Tailwind, no standalone CSS (see CODE_STANDARDS.md).

## Privacy rules (non-negotiable)

- User files must **never** be uploaded. All PDF/image/text processing happens in the browser.
- No first-party cookies and no tracking beyond owner-approved, cookieless Cloudflare Web Analytics (aggregate statistics only, disclosed in the Privacy Policy). The only third-party script in the page is the owner-approved Buy Me a Coffee support widget in `frontend/index.html` (it may set its own cookies; disclosed in the Privacy Policy). localStorage stores only the theme preference (`pageTheme`) and language preference (`language`). UI is trilingual (en / zh-Hant / zh-Hans) via hand-rolled i18n in `src/i18n/` — every user-facing string goes through `t(key)` with dictionaries in `src/i18n/messages/` (en defines keys, zh files must match); utils throw `LocalizedError` instead of display text.
- If a future feature needs server processing, update the Privacy Policy page first and get the owner's approval.
