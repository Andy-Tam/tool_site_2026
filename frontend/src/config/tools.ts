import metaData from "./tools-meta.json";

export type ToolCategory = "pdf" | "text" | "calculator" | "dev";

export interface ToolInfo {
  id: string;
  /** Route path, e.g. "/tools/merge-pdf" */
  path: string;
  name: string;
  nameEn: string;
  description: string;
  category: ToolCategory;
  keywords: string;
  icon: string;
}

/** i18n message key for a category label, e.g. t(categoryLabelKey(tool.category)). */
export function categoryLabelKey(category: ToolCategory) {
  return `category.${category}` as const;
}

/** i18n message keys for a tool's localized name/description. */
export function toolNameKey(tool: ToolInfo) {
  return `tool.${tool.id}.name` as const;
}
export function toolDescriptionKey(tool: ToolInfo) {
  return `tool.${tool.id}.description` as const;
}

// Tool registry data lives in tools-meta.json so the build-time prerender
// script (scripts/prerender.mjs) reads exactly the same list — SEO metadata,
// sitemap and the homepage can never drift apart. Add new tools there.
export const tools: ToolInfo[] = metaData.tools as ToolInfo[];

export function findTool(id: string): ToolInfo {
  const tool = tools.find((t) => t.id === id);
  if (!tool) throw new Error(`Unknown tool: ${id}`);
  return tool;
}
