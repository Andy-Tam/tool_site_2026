import metaData from "./tools-meta.json";
import { normalizeSiteUrl } from "./seo-lib.mjs";

/**
 * Site-wide SEO/deployment config.
 *
 * SITE_URL comes from the VITE_SITE_URL environment variable at build time
 * (set it in Cloudflare Pages once the real domain is chosen — see
 * DEPLOYMENT.md). The fallback is the placeholder Pages subdomain and MUST
 * be replaced via VITE_SITE_URL before launch, otherwise canonical URLs,
 * sitemap.xml and OG tags will point at the placeholder.
 */
export const SITE_URL = normalizeSiteUrl(
  import.meta.env.VITE_SITE_URL || metaData.fallbackSiteUrl,
);
export const SITE_NAME = metaData.siteName;
export const DEFAULT_DESCRIPTION = metaData.defaultDescription;
export const OG_IMAGE_PATH = metaData.ogImage;

/** Public contact email shown on the Contact page. */
export const CONTACT_EMAIL = "andytamself@gmail.com";
