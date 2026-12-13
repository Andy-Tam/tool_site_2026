import { useEffect } from "react";
import metaData from "../config/tools-meta.json";
import { SITE_URL } from "../config/site";
import { buildSeoMeta, type SeoMeta } from "../config/seo-lib.mjs";
import { tools } from "../config/tools";
import { useTranslation } from "../i18n/useTranslation";
import type { Language } from "../i18n/language";
import type { MessageKey } from "../i18n/dictionaries";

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

function applySeo(meta: SeoMeta, ogLocale: string) {
  document.title = meta.title;
  setMeta("name", "description", meta.description);
  setMeta("name", "robots", meta.noindex ? "noindex, nofollow" : null);
  setMeta("property", "og:type", meta.ogType);
  setMeta("property", "og:title", meta.title);
  setMeta("property", "og:description", meta.description);
  setMeta("property", "og:image", meta.ogImage);
  setMeta("property", "og:locale", ogLocale);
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
const OG_LOCALES: Record<Language, string> = {
  en: "en_US",
  "zh-Hant": "zh_HK",
  "zh-Hans": "zh_CN",
};

const STATIC_SEO_KEYS: Record<string, string> = {
  "/": "seo.home",
  "/about": "seo.about",
  "/contact": "seo.contact",
  "/privacy": "seo.privacy",
};

/**
 * Runtime SEO follows the selected language. The build-time prerender and
 * sitemap stay zh-Hant (the default) until localized routes exist — see
 * DEPLOYMENT.md.
 */
export function useSeo(path: string) {
  const { t, language } = useTranslation();
  useEffect(() => {
    const meta = buildSeoMeta(path, SITE_URL, metaData);
    const siteName = t("site.name");
    const tool = tools.find((tool) => tool.path === path);
    if (tool) {
      const name = t(`tool.${tool.id}.name` as MessageKey);
      meta.title =
        language === "en"
          ? `${name} | ${siteName}`
          : `${name} (${tool.nameEn}) | ${siteName}`;
      meta.description = t(`tool.${tool.id}.description` as MessageKey);
      if (meta.jsonLd) {
        meta.jsonLd = {
          ...meta.jsonLd,
          name,
          description: meta.description,
          inLanguage: language,
        };
      }
    } else if (STATIC_SEO_KEYS[path]) {
      const prefix = STATIC_SEO_KEYS[path];
      const pageName = t(`${prefix}.title` as MessageKey);
      meta.title =
        path === "/" ? `${siteName} — ${pageName}` : `${pageName} | ${siteName}`;
      meta.description = t(`${prefix}.description` as MessageKey);
      if (meta.jsonLd) {
        meta.jsonLd = {
          ...meta.jsonLd,
          name: path === "/" ? siteName : pageName,
          description: meta.description,
          inLanguage: language,
        };
      }
    } else {
      meta.title = `${t("notFound.title")} | ${siteName}`;
      meta.description = t("site.defaultDescription");
    }
    applySeo(meta, OG_LOCALES[language]);
  }, [path, t, language]);
}
