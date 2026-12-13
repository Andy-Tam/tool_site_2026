import { describe, expect, it } from "vitest";
import metaData from "./tools-meta.json";
import { tools } from "./tools";
import {
  buildSeoMeta,
  escapeHtml,
  fallbackHtml,
  metaTagsHtml,
  publicRoutes,
  robotsTxt,
  sitemapXml,
} from "./seo-lib.mjs";

const SITE = "https://tools.example.com";

describe("tools registry / prerender data sync", () => {
  it("registry is exactly the shared tools-meta.json list", () => {
    expect(tools.map((t) => t.path)).toEqual(
      metaData.tools.map((t) => t.path),
    );
    expect(tools).toHaveLength(17);
  });

  it("public routes cover home, footer pages and every tool once", () => {
    const routes = publicRoutes(metaData);
    expect(routes).toContain("/");
    expect(routes).toContain("/about");
    expect(routes).toContain("/contact");
    expect(routes).toContain("/privacy");
    for (const tool of tools) expect(routes).toContain(tool.path);
    expect(new Set(routes).size).toBe(routes.length);
    expect(routes).toHaveLength(4 + tools.length);
  });

  it("tool paths are unique and well-formed", () => {
    for (const tool of tools) {
      expect(tool.path).toMatch(/^\/tools\/[a-z0-9-]+$/);
      expect(tool.description.length).toBeGreaterThan(10);
    }
  });
});

describe("buildSeoMeta", () => {
  it("home gets WebSite JSON-LD and root canonical", () => {
    const meta = buildSeoMeta("/", SITE, metaData);
    expect(meta.title).toContain("ANTRATA 工具箱");
    expect(meta.canonical).toBe(`${SITE}/`);
    expect(meta.noindex).toBe(false);
    expect(meta.jsonLd?.["@type"]).toBe("WebSite");
  });

  it("tool pages derive title/description from the registry", () => {
    const meta = buildSeoMeta("/tools/merge-pdf", SITE, metaData);
    expect(meta.title).toContain("合併 PDF");
    expect(meta.title).toContain("Merge PDF");
    expect(meta.description).toContain("唔會上傳");
    expect(meta.canonical).toBe(`${SITE}/tools/merge-pdf`);
    expect(meta.jsonLd?.["@type"]).toBe("SoftwareApplication");
  });

  it("footer pages get WebPage JSON-LD", () => {
    const meta = buildSeoMeta("/privacy", SITE, metaData);
    expect(meta.title).toContain("隱私權政策");
    expect(meta.jsonLd?.["@type"]).toBe("WebPage");
  });

  it("unknown paths are noindex with no canonical or JSON-LD", () => {
    const meta = buildSeoMeta("/no-such-page", SITE, metaData);
    expect(meta.noindex).toBe(true);
    expect(meta.canonical).toBeNull();
    expect(meta.jsonLd).toBeNull();
    expect(metaTagsHtml(meta)).toContain('content="noindex, nofollow"');
    expect(metaTagsHtml(meta)).not.toContain('rel="canonical"');
  });

  it("trailing slash on the site URL does not double up", () => {
    const meta = buildSeoMeta("/tools/base64", `${SITE}/`, metaData);
    expect(meta.canonical).toBe(`${SITE}/tools/base64`);
    expect(meta.ogImage).toBe(`${SITE}/og-image.svg`);
  });
});

describe("metaTagsHtml / fallbackHtml", () => {
  it("emits title, description, canonical, OG, Twitter and JSON-LD", () => {
    const html = metaTagsHtml(buildSeoMeta("/tools/qr-code", SITE, metaData));
    expect(html).toContain("<title>二維碼生成");
    expect(html).toContain('name="description"');
    expect(html).toContain(`rel="canonical" href="${SITE}/tools/qr-code"`);
    expect(html).toContain('property="og:image"');
    expect(html).toContain('name="twitter:card"');
    expect(html).toContain('type="application/ld+json"');
  });

  it("escapes HTML in attribute values", () => {
    expect(escapeHtml('a"b<c>&d')).toBe("a&quot;b&lt;c&gt;&amp;d");
  });

  it("home fallback links to every tool", () => {
    const html = fallbackHtml(buildSeoMeta("/", SITE, metaData), metaData);
    expect(html).toContain("<h1>");
    for (const tool of tools) {
      expect(html).toContain(`href="${tool.path}"`);
    }
  });

  it("tool fallback has heading, description and privacy note", () => {
    const html = fallbackHtml(
      buildSeoMeta("/tools/json-crack", SITE, metaData),
      metaData,
    );
    expect(html).toContain("JSON 視覺化");
    expect(html).toContain("唔會上傳");
  });
});

describe("sitemap.xml / robots.txt", () => {
  it("sitemap lists every public route with absolute URLs", () => {
    const xml = sitemapXml(metaData, SITE, "2026-12-13");
    expect(xml).toContain(`<loc>${SITE}/</loc>`);
    for (const route of publicRoutes(metaData)) {
      if (route !== "/") expect(xml).toContain(`<loc>${SITE}${route}</loc>`);
    }
    expect(xml).toContain("<lastmod>2026-12-13</lastmod>");
    expect(xml.match(/<url>/g)).toHaveLength(publicRoutes(metaData).length);
  });

  it("robots allows all and points at the sitemap", () => {
    const txt = robotsTxt(SITE);
    expect(txt).toContain("User-agent: *");
    expect(txt).toContain("Allow: /");
    expect(txt).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  });
});
