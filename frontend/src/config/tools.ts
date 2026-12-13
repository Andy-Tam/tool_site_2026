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

export const categoryLabels: Record<ToolCategory, string> = {
  pdf: "PDF 工具",
  text: "文字工具",
  calculator: "計算工具",
  dev: "開發工具",
};

// Tool registry data lives in tools-meta.json so the build-time prerender
// script (scripts/prerender.mjs) reads exactly the same list — SEO metadata,
// sitemap and the homepage can never drift apart. Add new tools there.
export const tools: ToolInfo[] = metaData.tools as ToolInfo[];

export function findTool(id: string): ToolInfo {
  const tool = tools.find((t) => t.id === id);
  if (!tool) throw new Error(`Unknown tool: ${id}`);
  return tool;
}
