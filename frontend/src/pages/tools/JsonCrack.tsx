import { useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Tab,
  Tabs,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { useTranslation } from "../../i18n/useTranslation";
import ToolPageShell from "../../components/ToolPageShell";
import { downloadBlob, formatBytes } from "../../utils/download";
import {
  buildTree,
  formatLeaf,
  jsonStats,
  layoutJsonGraph,
  parseJson,
  type JsonTreeNode,
  type JsonType,
} from "../../utils/json-tree";

const SAMPLE_JSON = JSON.stringify(
  {
    name: "ANTRATA 工具箱",
    free: true,
    tools: [
      { id: "merge-pdf", category: "pdf", popular: true },
      { id: "qr-code", category: "dev", popular: false },
      { id: "json-crack", category: "dev", popular: true },
    ],
    stats: { totalTools: 17, languages: ["zh-Hant", "en"], rating: 4.9 },
    backend: null,
  },
  null,
  2,
);

const TREE_RENDER_LIMIT = 2000;

function typeColors(mode: "light" | "dark"): Record<JsonType, string> {
  return mode === "dark"
    ? {
        object: "#b79cff",
        array: "#7dd3fc",
        string: "#86efac",
        number: "#fbbf24",
        boolean: "#f472b6",
        null: "#9ca3af",
      }
    : {
        object: "#5f439e",
        array: "#0369a1",
        string: "#15803d",
        number: "#b45309",
        boolean: "#be185d",
        null: "#6b7280",
      };
}

function truncate(text: string, max = 34): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/* ---------------- Tree view ---------------- */

interface VisibleRow {
  node: JsonTreeNode;
  hasChildren: boolean;
  collapsed: boolean;
  matches: boolean;
}

function flattenVisible(
  root: JsonTreeNode,
  collapsedIds: Set<string>,
  query: string,
): { rows: VisibleRow[]; truncated: boolean } {
  const rows: VisibleRow[] = [];
  const q = query.trim().toLowerCase();
  let truncated = false;

  const matchesQuery = (node: JsonTreeNode): boolean => {
    if (q === "") return false;
    if (node.key.toLowerCase().includes(q)) return true;
    return (
      node.value !== undefined &&
      formatLeaf(node.value).toLowerCase().includes(q)
    );
  };

  const walk = (node: JsonTreeNode) => {
    if (rows.length >= TREE_RENDER_LIMIT) {
      truncated = true;
      return;
    }
    const collapsed = collapsedIds.has(node.id);
    rows.push({
      node,
      hasChildren: node.children.length > 0,
      collapsed,
      matches: matchesQuery(node),
    });
    if (!collapsed) node.children.forEach(walk);
  };
  walk(root);
  return { rows, truncated };
}

function TreeView({ root, query }: { root: JsonTreeNode; query: string }) {
  const { t, language } = useTranslation();
  const fmt = new Intl.NumberFormat(language);
  const theme = useTheme();
  const colors = typeColors(theme.palette.mode);
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());
  const { rows, truncated } = useMemo(
    () => flattenVisible(root, collapsedIds, query),
    [root, collapsedIds, query],
  );
  const matchCount = rows.filter((r) => r.matches).length;

  const toggle = (id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const collectContainerIds = (node: JsonTreeNode, acc: string[] = []): string[] => {
    if (node.children.length > 0 && node.depth > 0) acc.push(node.id);
    node.children.forEach((c) => collectContainerIds(c, acc));
    return acc;
  };

  return (
    <Box>
      <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", mb: 2, alignItems: "center" }}>
        <Button size="small" variant="outlined" onClick={() => setCollapsedIds(new Set())}>
          {t("dev.json.expandAll")}
        </Button>
        <Button
          size="small"
          variant="outlined"
          onClick={() => setCollapsedIds(new Set(collectContainerIds(root)))}
        >
          {t("dev.json.collapseAll")}
        </Button>
        {query.trim() !== "" && (
          <Typography variant="body2" color="text.secondary">
            {t("dev.json.matches", { count: fmt.format(matchCount) })}
          </Typography>
        )}
      </Box>
      <Box
        sx={{
          fontFamily: "monospace",
          fontSize: "0.875rem",
          overflowX: "auto",
          maxHeight: 560,
          overflowY: "auto",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          p: 2,
          bgcolor: "background.default",
        }}
      >
        {rows.map(({ node, hasChildren, collapsed, matches }) => (
          <Box
            key={node.id}
            sx={{
              pl: node.depth * 2.5,
              py: 0.25,
              whiteSpace: "nowrap",
              borderRadius: 1,
              bgcolor: matches
                ? theme.palette.mode === "dark"
                  ? "rgba(251, 191, 36, 0.18)"
                  : "rgba(251, 191, 36, 0.30)"
                : "transparent",
            }}
          >
            {hasChildren ? (
              <Box
                component="button"
                type="button"
                aria-label={
                  collapsed
                    ? t("dev.json.expandNode", { key: node.key })
                    : t("dev.json.collapseNode", { key: node.key })
                }
                aria-expanded={!collapsed}
                onClick={() => toggle(node.id)}
                sx={{
                  border: "none",
                  background: "none",
                  cursor: "pointer",
                  color: "text.secondary",
                  font: "inherit",
                  p: 0,
                  mr: 0.5,
                  width: 16,
                }}
              >
                {collapsed ? "▸" : "▾"}
              </Box>
            ) : (
              <Box component="span" sx={{ display: "inline-block", width: 20 }} />
            )}
            <Box component="span" sx={{ color: "text.primary", fontWeight: 600 }}>
              {node.key}
            </Box>
            <Box component="span" sx={{ color: "text.secondary" }}>
              :{" "}
            </Box>
            {hasChildren || node.type === "object" || node.type === "array" ? (
              <Box component="span" sx={{ color: colors[node.type] }}>
                {node.type === "array"
                  ? t("dev.json.arrayItems", { count: fmt.format(node.childCount) })
                  : t("dev.json.objectKeys", { count: fmt.format(node.childCount) })}
              </Box>
            ) : (
              <Box component="span" sx={{ color: colors[node.type] }}>
                {node.value !== undefined ? formatLeaf(node.value) : ""}
              </Box>
            )}
          </Box>
        ))}
        {truncated && (
          <Alert severity="warning" variant="outlined" sx={{ mt: 2 }}>
            {t("dev.json.treeTruncated", { limit: fmt.format(TREE_RENDER_LIMIT) })}
          </Alert>
        )}
      </Box>
    </Box>
  );
}

/* ---------------- Graph view ---------------- */

function GraphView({ value }: { value: Parameters<typeof layoutJsonGraph>[0] }) {
  const { t, language } = useTranslation();
  const fmt = useMemo(() => new Intl.NumberFormat(language), [language]);
  const theme = useTheme();
  const colors = typeColors(theme.palette.mode);
  const layout = useMemo(
    () =>
      layoutJsonGraph(value, undefined, {
        arrayItems: (count) => t("dev.json.arrayItems", { count: fmt.format(count) }),
        objectKeys: (count) => t("dev.json.objectKeys", { count: fmt.format(count) }),
        hiddenRows: (count) => t("dev.json.hiddenRows", { count: fmt.format(count) }),
      }),
    [value, t, fmt],
  );
  const [transform, setTransform] = useState({ x: 16, y: 16, k: 0.85 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null,
  );
  const [dragging, setDragging] = useState(false);

  const zoomBy = (factor: number) =>
    setTransform((t) => ({ ...t, k: Math.min(2.5, Math.max(0.15, t.k * factor)) }));

  return (
    <Box>
      <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", mb: 2, alignItems: "center" }}>
        <Button
          size="small"
          variant="outlined"
          onClick={() => zoomBy(1.25)}
          aria-label={t("dev.json.zoomInAria")}
        >
          {t("dev.json.zoomIn")}
        </Button>
        <Button
          size="small"
          variant="outlined"
          onClick={() => zoomBy(0.8)}
          aria-label={t("dev.json.zoomOutAria")}
        >
          {t("dev.json.zoomOut")}
        </Button>
        <Button
          size="small"
          variant="outlined"
          onClick={() => setTransform({ x: 16, y: 16, k: 0.85 })}
        >
          {t("dev.json.resetView")}
        </Button>
        <Typography variant="body2" color="text.secondary">
          {t("dev.json.graphHint", { percent: fmt.format(Math.round(transform.k * 100)) })}
        </Typography>
      </Box>
      {layout.truncated && (
        <Alert severity="warning" variant="outlined" sx={{ mb: 2 }}>
          {t("dev.json.graphTruncated", {
            total: fmt.format(layout.totalContainers),
            shown: fmt.format(layout.nodes.length),
          })}
        </Alert>
      )}
      <Box
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          bgcolor: "background.default",
          height: 560,
          overflow: "hidden",
          cursor: dragging ? "grabbing" : "grab",
          touchAction: "none",
        }}
        onPointerDown={(e) => {
          dragRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            origX: transform.x,
            origY: transform.y,
          };
          setDragging(true);
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const drag = dragRef.current;
          if (!drag) return;
          setTransform((t) => ({
            ...t,
            x: drag.origX + (e.clientX - drag.startX),
            y: drag.origY + (e.clientY - drag.startY),
          }));
        }}
        onPointerUp={() => {
          dragRef.current = null;
          setDragging(false);
        }}
        onWheel={(e) => {
          zoomBy(e.deltaY < 0 ? 1.1 : 0.9);
        }}
      >
        <svg width="100%" height="100%" role="img" aria-label={t("dev.json.graphAria")}>
          <g transform={`translate(${transform.x},${transform.y}) scale(${transform.k})`}>
            {layout.edges.map((edge) => {
              const midX = (edge.fromX + edge.toX) / 2;
              return (
                <path
                  key={`${edge.fromId}-${edge.toId}`}
                  d={`M ${edge.fromX} ${edge.fromY} C ${midX} ${edge.fromY}, ${midX} ${edge.toY}, ${edge.toX} ${edge.toY}`}
                  fill="none"
                  stroke={theme.palette.primary.main}
                  strokeWidth={1.6}
                  opacity={0.65}
                />
              );
            })}
            {layout.nodes.map((node) => (
              <g key={node.id} transform={`translate(${node.x},${node.y})`}>
                <rect
                  width={node.width}
                  height={node.height}
                  rx={10}
                  fill={theme.palette.background.paper}
                  stroke={theme.palette.divider}
                  strokeWidth={1.2}
                />
                <rect
                  width={node.width}
                  height={30}
                  rx={10}
                  fill={
                    theme.palette.mode === "dark"
                      ? "rgba(183, 156, 255, 0.16)"
                      : "rgba(95, 67, 158, 0.10)"
                  }
                />
                <text
                  x={12}
                  y={20}
                  fontSize={13}
                  fontWeight={700}
                  fill={colors[node.type]}
                  fontFamily="monospace"
                >
                  {truncate(node.title, 26)}
                  {node.type === "array" ? "  [ ]" : node.type === "object" ? "  { }" : ""}
                </text>
                {node.rows.map((row, i) => (
                  <text
                    key={`${row.key}-${i}`}
                    x={12}
                    y={30 + i * 22 + 15}
                    fontSize={12}
                    fontFamily="monospace"
                  >
                    <tspan fill={theme.palette.text.primary} fontWeight={600}>
                      {truncate(row.key, 16)}
                    </tspan>
                    <tspan fill={theme.palette.text.secondary}>: </tspan>
                    <tspan fill={colors[row.type]}>{truncate(row.display, 24)}</tspan>
                  </text>
                ))}
              </g>
            ))}
          </g>
        </svg>
      </Box>
    </Box>
  );
}

/* ---------------- Page ---------------- */

type View = "tree" | "graph";

export default function JsonCrack() {
  const { t, language } = useTranslation();
  const fmt = new Intl.NumberFormat(language);
  const [text, setText] = useState(SAMPLE_JSON);
  const [view, setView] = useState<View>("graph");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => parseJson(text), [text]);
  const stats = useMemo(
    () => (parsed.ok ? jsonStats(parsed.value) : null),
    [parsed],
  );
  const tree = useMemo(
    () => (parsed.ok ? buildTree(parsed.value) : null),
    [parsed],
  );

  const format = () => {
    if (parsed.ok) setText(JSON.stringify(parsed.value, null, 2));
  };
  const minify = () => {
    if (parsed.ok) setText(JSON.stringify(parsed.value));
  };
  const copyText = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ToolPageShell toolId="json-crack" wide>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "minmax(340px, 5fr) 7fr" },
          gap: 3,
          alignItems: "start",
        }}
      >
        <Box sx={{ display: "grid", gap: 2 }}>
          <TextField
            label="JSON"
            value={text}
            onChange={(e) => setText(e.target.value)}
            multiline
            minRows={16}
            maxRows={24}
            fullWidth
            error={!parsed.ok && text.trim() !== ""}
            slotProps={{
              input: { sx: { fontFamily: "monospace", fontSize: "0.85rem" } },
            }}
          />
          {!parsed.ok && text.trim() !== "" && (
            <Alert severity="error">
              {parsed.line !== null && parsed.column !== null
                ? t("dev.json.parseErrorAt", {
                    line: fmt.format(parsed.line),
                    column: fmt.format(parsed.column),
                    error: parsed.error,
                  })
                : t("dev.json.parseError", { error: parsed.error })}
            </Alert>
          )}
          {parsed.ok && stats && (
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              <Chip
                label={t("dev.json.statsNodes", { count: fmt.format(stats.nodes) })}
                size="small"
                variant="outlined"
              />
              <Chip
                label={t("dev.json.statsKeys", { count: fmt.format(stats.keys) })}
                size="small"
                variant="outlined"
              />
              <Chip
                label={t("dev.json.statsDepth", { depth: fmt.format(stats.maxDepth) })}
                size="small"
                variant="outlined"
              />
              <Chip
                label={t("dev.json.statsSize", {
                  size: formatBytes(new TextEncoder().encode(text).length),
                })}
                size="small"
                variant="outlined"
              />
            </Box>
          )}
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
            <Button variant="outlined" size="small" onClick={format} disabled={!parsed.ok}>
              {t("dev.json.format")}
            </Button>
            <Button variant="outlined" size="small" onClick={minify} disabled={!parsed.ok}>
              {t("dev.json.minify")}
            </Button>
            <Button variant="outlined" size="small" onClick={copyText} disabled={text === ""}>
              {copied ? t("common.copied") : t("dev.json.copyJson")}
            </Button>
            <Button
              variant="outlined"
              size="small"
              disabled={!parsed.ok}
              onClick={() =>
                downloadBlob(new Blob([text], { type: "application/json" }), "data.json")
              }
            >
              {t("dev.json.downloadJson")}
            </Button>
            <Button variant="outlined" size="small" onClick={() => setText(SAMPLE_JSON)}>
              {t("dev.json.loadSample")}
            </Button>
            <Button variant="outlined" size="small" onClick={() => setText("")} disabled={text === ""}>
              {t("common.clear")}
            </Button>
          </Box>
        </Box>

        <Box>
          <Box
            sx={{
              display: "flex",
              gap: 2,
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 2,
            }}
          >
            <Tabs value={view} onChange={(_, v: View) => setView(v)} aria-label={t("dev.json.viewAria")}>
              <Tab value="graph" label={t("dev.json.viewGraph")} />
              <Tab value="tree" label={t("dev.json.viewTree")} />
            </Tabs>
            {view === "tree" && (
              <TextField
                label={t("dev.json.searchLabel")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                size="small"
                sx={{ minWidth: 200 }}
              />
            )}
          </Box>
          {parsed.ok && tree ? (
            view === "tree" ? (
              <TreeView root={tree} query={query} />
            ) : (
              <GraphView value={parsed.value} />
            )
          ) : (
            <Box
              sx={{
                border: "2px dashed",
                borderColor: "divider",
                borderRadius: 2,
                p: 4,
                textAlign: "center",
                color: "text.secondary",
              }}
            >
              <Typography variant="body2">
                {text.trim() === "" ? t("dev.json.emptyHint") : t("dev.json.invalidHint")}
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    </ToolPageShell>
  );
}
