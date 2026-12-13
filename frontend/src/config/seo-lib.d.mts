export interface ToolMetaEntry {
  id: string;
  path: string;
  name: string;
  nameEn: string;
  description: string;
  category: string;
  keywords: string;
  icon: string;
}

export interface StaticPageMeta {
  path: string;
  name: string;
  description: string;
}

export interface SiteMetaData {
  siteName: string;
  fallbackSiteUrl: string;
  defaultDescription: string;
  ogImage: string;
  staticPages: StaticPageMeta[];
  tools: ToolMetaEntry[];
}

export interface SeoMeta {
  path: string;
  title: string;
  description: string;
  canonical: string | null;
  ogImage: string;
  noindex: boolean;
  ogType: string;
  jsonLd: Record<string, unknown> | null;
}

export function normalizeSiteUrl(url: string): string;
export function absoluteUrl(siteUrl: string, path: string): string;
export function escapeHtml(value: string): string;
export function buildSeoMeta(
  path: string,
  siteUrl: string,
  data: SiteMetaData,
): SeoMeta;
export function publicRoutes(data: SiteMetaData): string[];
export function metaTagsHtml(meta: SeoMeta): string;
export function fallbackHtml(meta: SeoMeta, data: SiteMetaData): string;
export function sitemapXml(
  data: SiteMetaData,
  siteUrl: string,
  lastmod?: string,
): string;
export function robotsTxt(siteUrl: string): string;
