import { useEffect } from "react";
import metaData from "../config/tools-meta.json";
import { SITE_URL } from "../config/site";
import { buildSeoMeta, type SeoMeta } from "../config/seo-lib.mjs";

function setMeta(attr: "name" | "property", key: string, content: string | null) {
  const selector = `meta[${attr}="${key}"]`;
  const existing = document.head.querySelector<HTMLMetaElement>(selector);
  if (content === null) {
    existing?.remove();
    return;
  }
  const el = existing ?? document.createElement("meta");
  el.setAttribute(attr, key);
  el.setAttribute("content", content);
  if (!existing) document.head.appendChild(el);
}

function applySeo(meta: SeoMeta) {
  document.title = meta.title;
  setMeta("name", "description", meta.description);
  setMeta("name", "robots", meta.noindex ? "noindex, nofollow" : null);
  setMeta("property", "og:type", meta.ogType);
  setMeta("property", "og:title", meta.title);
  setMeta("property", "og:description", meta.description);
  setMeta("property", "og:image", meta.ogImage);
  setMeta("property", "og:locale", "zh_HK");
  setMeta("property", "og:url", meta.canonical);
  setMeta("name", "twitter:card", "summary_large_image");
  setMeta("name", "twitter:title", meta.title);
  setMeta("name", "twitter:description", meta.description);
  setMeta("name", "twitter:image", meta.ogImage);

  const canonical = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  if (meta.canonical === null) {
    canonical?.remove();
  } else if (canonical) {
    canonical.href = meta.canonical;
  } else {
    const link = document.createElement("link");
    link.rel = "canonical";
    link.href = meta.canonical;
    document.head.appendChild(link);
  }

  const jsonLdId = "seo-jsonld";
  const existingScript = document.getElementById(jsonLdId);
  if (meta.jsonLd === null) {
    existingScript?.remove();
  } else {
    const script =
      existingScript ?? document.createElement("script");
    script.id = jsonLdId;
    script.setAttribute("type", "application/ld+json");
    script.textContent = JSON.stringify(meta.jsonLd);
    if (!existingScript) document.head.appendChild(script);
  }
}

/**
 * Apply per-route SEO tags (title, description, canonical, OG/Twitter,
 * JSON-LD) for the given path. Metadata comes from the same shared logic
 * and data as the build-time prerender, so client-side navigation stays
 * consistent with what crawlers see in the static HTML.
 */
export function useSeo(path: string) {
  useEffect(() => {
    applySeo(buildSeoMeta(path, SITE_URL, metaData));
  }, [path]);
}
