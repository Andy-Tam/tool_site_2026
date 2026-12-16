# Coding Standards & Absolute Prohibitions
# tool_site_2026 — prevents AI repeated mistakes
# Adapted from blog_site_2026 CODE_STANDARDS.md

## Styling — MUI v9 only, NO Tailwind

- **USE**: `@mui/material` components + `sx` prop for layout/styling (established pattern throughout `frontend/src/`)
- **PROHIBIT**: Hand-writing standalone `.css` files or `.css` imports for visual styling. `src/index.css` stays a minimal reset only; `CssBaseline` handles the rest.
- **PROHIBIT**: Installing Tailwind CSS or any CSS-in-JS library other than @emotion/react (already a dependency, used via MUI).

## Import paths — bundler resolution, no `__dirname`

- **USE**: Frontend relative imports **without** `.js` suffix (e.g. `import X from './x'`), matching blog_site_2026 frontend (Vite bundler module resolution).
- **PROHIBIT**: Using `__dirname` — it does not exist in ESM. Use `import.meta.dirname` instead if you need path resolution.

## Import ordering — consistent within each file

- **Frontend (React)**: `react` first, then `react-router-dom`, then `@mui/*`, then other third-party packages (pdf-lib, pdfjs-dist, jszip, docx), then local modules.
- **PROHIBIT**: Random import ordering.

## Privacy — files stay in the browser

- **PROHIBIT**: Uploading user files to any server, or adding a backend that processes user files, without the owner's explicit approval.
- **REQUIRED**: PDF tools stay client-side (pdf-lib / pdfjs-dist). Every file tool shows the privacy note 「檔案只會喺你嘅瀏覽器處理，唔會上傳」.
- **PROHIBIT**: Adding analytics, tracking scripts or cookies. Exceptions: owner-approved, cookieless Cloudflare Web Analytics (aggregate statistics only) and the owner-approved Buy Me a Coffee support widget in `frontend/index.html`, disclosed in the Privacy Policy. localStorage stores only the theme preference (`pageTheme`) and language preference (`language`). If that ever changes, update the Privacy Policy page in the same change.

## PDF tool UX

- **REQUIRED**: Every file tool uses `FileDropzone`, shows a clear localized error `Alert` (en / zh-Hant / zh-Hans via `src/i18n/`) for invalid/encrypted/corrupt files, disables actions while processing with progress text, and offers a result download.
- **REQUIRED**: Lazy-load tool pages in `src/config/routes.tsx` (`React.lazy`) so pdf-lib/pdfjs-dist stay out of the homepage bundle. pdfjs-dist is dynamically imported inside `src/utils/pdf.ts` only.

## Testing — Vitest, not Jest

- **USE**: Vitest. Pure logic (unit conversion, word counting, page-range parsing) lives in `src/utils/` with colocated `*.test.ts`.
- **PROHIBIT**: Using `jest.fn()` for mocks. Use `vi.fn()`.

## Lint — oxlint

- **USE**: `npm run lint` (oxlint) from `frontend/`. Config in `.oxlintrc.json` has `react`, `typescript`, `oxc` plugins.
- **REQUIRED**: `npm run lint`, `npx tsc -b`, `npm run test` and `npm run build` all pass before a change is considered done.

## npm package installations — consent required

- **PROHIBIT**: Installing new npm packages without explicit approval. Each new dependency:
  1. Must not conflict with the existing stack (React 19, MUI v9, Vite, pdf-lib, pdfjs-dist)
  2. Must be approved before running `npm install <pkg>`
  3. Must be added to `frontend/package.json` dependencies/devDependencies

## TypeScript strictness

- **USE**: `"type": "module"`, `verbatimModuleSyntax` (use `import type` for type-only imports), `noUnusedLocals` / `noUnusedParameters`.
- **PROHIBIT**: Declaring `any` freely. Prefer explicit types.

## Git commits — descriptive, atomic

- **USE**: One logical change per commit. Messages should describe what, not how (e.g. "add: Merge PDF tool" not "fix stuff").
- **PROHIBIT**: Commit messages like "fixed thing" or "wip" without description.
