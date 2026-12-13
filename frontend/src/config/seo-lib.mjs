// Shared SEO metadata logic, used by BOTH the React runtime
// (src/hooks/useSeo.ts) and the build-time prerender script
// (scripts/prerender.mjs), so the two can never drift apart.
// Plain JS on purpose: the prerender script runs in Node without a
// TypeScript build step. Types live in seo-lib.d.mts.

export function normalizeSiteUrl(url) {
  return String(url).replace(/\/+$/, "");
}

export function absoluteUrl(siteUrl, path) {
  const base = normalizeSiteUrl(siteUrl);
  return path === "/" ? `${base}/` : `${base}${path}`;
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const PRIVACY_SUFFIX = "免費、免註冊，檔案只會喺你嘅瀏覽器處理，唔會上傳。";

/**
 * Build the SEO metadata for one route path.
 * `data` is src/config/tools-meta.json (site defaults + static pages + tools).
 * Unknown paths get a noindex "not found" meta with no canonical.
 */
export function buildSeoMeta(path, siteUrl, data) {
  const ogImage = absoluteUrl(siteUrl, data.ogImage);
  const tool = data.tools.find((t) => t.path === path);
  if (tool) {
    const canonical = absoluteUrl(siteUrl, tool.path);
    const description = `${tool.description}${PRIVACY_SUFFIX}`;
    return {
      path,
      title: `${tool.name} (${tool.nameEn}) | ${data.siteName}`,
      description,
      canonical,
      ogImage,
      noindex: false,
      ogType: "website",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: `${tool.name} (${tool.nameEn})`,
        description,
        url: canonical,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Web",
        inLanguage: "zh-Hant",
        offers: { "@type": "Offer", price: "0", priceCurrency: "HKD" },
      },
    };
  }

  const page = data.staticPages.find((p) => p.path === path);
  if (page) {
    const canonical = absoluteUrl(siteUrl, page.path);
    const isHome = page.path === "/";
    return {
      path,
      title: isHome
        ? `${data.siteName} — ${page.name}`
        : `${page.name} | ${data.siteName}`,
      description: page.description,
      canonical,
      ogImage,
      noindex: false,
      ogType: "website",
      jsonLd: isHome
        ? {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: data.siteName,
            description: page.description,
            url: canonical,
            inLanguage: "zh-Hant",
          }
        : {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: page.name,
            description: page.description,
            url: canonical,
            inLanguage: "zh-Hant",
          },
    };
  }

  return {
    path,
    title: `搵唔到呢一頁 | ${data.siteName}`,
    description: data.defaultDescription,
    canonical: null,
    ogImage,
    noindex: true,
    ogType: "website",
    jsonLd: null,
  };
}

/** All public, indexable routes: home + tools + footer pages. */
export function publicRoutes(data) {
  return [
    ...data.staticPages.map((p) => p.path),
    ...data.tools.map((t) => t.path),
  ];
}

/** <head> tags for a meta object, as an HTML string (prerender). */
export function metaTagsHtml(meta) {
  const lines = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
  ];
  if (meta.noindex) {
    lines.push(`<meta name="robots" content="noindex, nofollow" />`);
  }
  if (meta.canonical) {
    lines.push(`<link rel="canonical" href="${escapeHtml(meta.canonical)}" />`);
  }
  lines.push(
    `<meta property="og:type" content="${escapeHtml(meta.ogType)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:image" content="${escapeHtml(meta.ogImage)}" />`,
    `<meta property="og:locale" content="zh_HK" />`,
  );
  if (meta.canonical) {
    lines.push(
      `<meta property="og:url" content="${escapeHtml(meta.canonical)}" />`,
    );
  }
  lines.push(
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(meta.ogImage)}" />`,
  );
  if (meta.jsonLd) {
    const json = JSON.stringify(meta.jsonLd).replaceAll("</script", "<\\/script");
    lines.push(`<script type="application/ld+json">${json}</script>`);
  }
  return lines.join("\n    ");
}

/**
 * Static fallback content placed inside #root by the prerender script.
 * Crawlers and no-JS visitors see meaningful content and links; React
 * replaces it on load.
 */
export function fallbackHtml(meta, data) {
  const style =
    "font-family:system-ui,-apple-system,'PingFang TC','Microsoft JhengHei',sans-serif;max-width:760px;margin:0 auto;padding:48px 24px;line-height:1.8";
  const tool = data.tools.find((t) => t.path === meta.path);
  if (meta.path === "/") {
    const items = data.tools
      .map(
        (t) =>
          `<li><a href="${escapeHtml(t.path)}">${escapeHtml(t.name)} (${escapeHtml(t.nameEn)})</a> — ${escapeHtml(t.description)}</li>`,
      )
      .join("\n        ");
    return `<div style="${style}">
      <h1>${escapeHtml(data.siteName)} — 免費線上工具</h1>
      <p>${escapeHtml(meta.description)}</p>
      <ul>
        ${items}
      </ul>
    </div>`;
  }
  if (tool) {
    return `<div style="${style}">
      <h1>${escapeHtml(tool.name)} (${escapeHtml(tool.nameEn)})</h1>
      <p>${escapeHtml(tool.description)}</p>
      <p>檔案只會喺你嘅瀏覽器處理，唔會上傳。免費、免註冊。</p>
      <p><a href="/">← 返回工具列表</a></p>
    </div>`;
  }
  const page = data.staticPages.find((p) => p.path === meta.path);
  const heading = page ? page.name : "搵唔到呢一頁";
  return `<div style="${style}">
      <h1>${escapeHtml(heading)}</h1>
      <p>${escapeHtml(meta.description)}</p>
      <p><a href="/">← 返回首頁</a></p>
    </div>`;
}

export function sitemapXml(data, siteUrl, lastmod) {
  const entry = (path, priority) =>
    [
      "  <url>",
      `    <loc>${escapeHtml(absoluteUrl(siteUrl, path))}</loc>`,
      lastmod ? `    <lastmod>${escapeHtml(lastmod)}</lastmod>` : null,
      "    <changefreq>monthly</changefreq>",
      `    <priority>${priority}</priority>`,
      "  </url>",
    ]
      .filter(Boolean)
      .join("\n");
  const urls = [
    ...data.staticPages.map((p) => entry(p.path, p.path === "/" ? "1.0" : "0.5")),
    ...data.tools.map((t) => entry(t.path, "0.8")),
  ];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
}

export function robotsTxt(siteUrl) {
  return [
    "User-agent: *",
    "Allow: /",
    "",
    `Sitemap: ${absoluteUrl(siteUrl, "/sitemap.xml")}`,
    "",
  ].join("\n");
}
