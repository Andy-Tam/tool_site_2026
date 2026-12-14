import metaData from "./tools-meta.json";
import { normalizeSiteUrl } from "./seo-lib.mjs";

/**
 * Site-wide SEO/deployment config.
 *
 * SITE_URL comes from the VITE_SITE_URL environment variable at build time
 * (set in Cloudflare Pages — see DEPLOYMENT.md). The fallback is the
 * production domain, so canonical URLs, sitemap.xml and OG tags stay
 * correct even without the env var.
 */
export const SITE_URL = normalizeSiteUrl(
  import.meta.env.VITE_SITE_URL || metaData.fallbackSiteUrl,
);
export const SITE_NAME = metaData.siteName;
export const DEFAULT_DESCRIPTION = metaData.defaultDescription;
export const OG_IMAGE_PATH = metaData.ogImage;

/** Public contact email shown on the Contact page. */
export const CONTACT_EMAIL = "hello@antrata.com";
