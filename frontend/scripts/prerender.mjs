// Build-time prerender for crawlers (no SSR framework, no new deps).
//
// Runs after `vite build` (see the "build" script in package.json). For each
// public route it writes dist/<route>/index.html based on the built
// dist/index.html, with route-specific title/meta/canonical/OG/JSON-LD and a
// static fallback inside #root that React replaces on load. It also writes
// dist/sitemap.xml and dist/robots.txt.
//
// Route/tool metadata comes from src/config/tools-meta.json — the same data
// the React app uses — and tag generation from src/config/seo-lib.mjs, the
// same logic as the runtime useSeo hook. Nothing here can drift from the app.
//
// SITE_URL: set VITE_SITE_URL (Cloudflare Pages env var) to the real domain.
// The fallback in tools-meta.json is a placeholder and must be replaced
// before launch, or canonical/sitemap/OG URLs will point at the placeholder.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildSeoMeta,
  fallbackHtml,
  metaTagsHtml,
  normalizeSiteUrl,
  publicRoutes,
  robotsTxt,
  sitemapXml,
} from "../src/config/seo-lib.mjs";

const frontendDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const distDir = path.join(frontendDir, "dist");

const data = JSON.parse(
  await readFile(path.join(frontendDir, "src/config/tools-meta.json"), "utf8"),
);
const siteUrl = normalizeSiteUrl(
  process.env.VITE_SITE_URL || process.env.SITE_URL || data.fallbackSiteUrl,
);
if (siteUrl === normalizeSiteUrl(data.fallbackSiteUrl)) {
  console.warn(
    `[prerender] WARNING: VITE_SITE_URL not set, using placeholder ${siteUrl}. ` +
      "Set it to the real domain before launch (see DEPLOYMENT.md).",
  );
}

const template = await readFile(path.join(distDir, "index.html"), "utf8");
if (!template.includes('<div id="root"></div>')) {
  throw new Error("prerender: dist/index.html has no empty #root to fill");
}

// Strip the template's generic title/description; per-route tags replace them.
const baseTemplate = template
  .replace(/\s*<title>.*?<\/title>/s, "")
  .replace(/\s*<meta\s+name="description"[^>]*>/s, "");

const routes = publicRoutes(data);
for (const route of routes) {
  const meta = buildSeoMeta(route, siteUrl, data);
  const html = baseTemplate
    .replace("</head>", `    ${metaTagsHtml(meta)}\n  </head>`)
    .replace(
      '<div id="root"></div>',
      `<div id="root">${fallbackHtml(meta, data)}</div>`,
    );
  const outPath =
    route === "/"
      ? path.join(distDir, "index.html")
      : path.join(distDir, route.slice(1), "index.html");
  await mkdir(path.dirname(outPath), { recursive: true });
  await writeFile(outPath, html);
}

const lastmod = new Date().toISOString().slice(0, 10);
await writeFile(path.join(distDir, "sitemap.xml"), sitemapXml(data, siteUrl, lastmod));
await writeFile(path.join(distDir, "robots.txt"), robotsTxt(siteUrl));

console.log(
  `[prerender] ${routes.length} routes prerendered for ${siteUrl}, sitemap.xml + robots.txt written`,
);
