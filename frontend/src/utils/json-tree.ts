export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export type JsonType =
  | "object"
  | "array"
  | "string"
  | "number"
  | "boolean"
  | "null";

export function jsonTypeOf(value: JsonValue): JsonType {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value as JsonType;
}

export function isContainer(value: JsonValue): value is JsonValue[] | { [key: string]: JsonValue } {
  return value !== null && typeof value === "object";
}

export type ParseResult =
  | { ok: true; value: JsonValue }
  | { ok: false; error: string; position: number | null; line: number | null; column: number | null };

/** Parse JSON, extracting position/line/column from the error when available. */
export function parseJson(text: string): ParseResult {
  try {
    return { ok: true, value: JSON.parse(text) as JsonValue };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const match = /position (\d+)/i.exec(message);
    const position = match ? Number(match[1]) : null;
    let line: number | null = null;
    let column: number | null = null;
    if (position !== null) {
      const before = text.slice(0, position);
      line = before.split("\n").length;
      column = position - before.lastIndexOf("\n");
    }
    return { ok: false, error: message, position, line, column };
  }
}

export interface JsonStats {
  /** Total values, counting containers and leaves. */
  nodes: number;
  /** Object keys across the whole document. */
  keys: number;
  maxDepth: number;
  counts: Record<JsonType, number>;
}

export function jsonStats(value: JsonValue): JsonStats {
  const counts: Record<JsonType, number> = {
    object: 0,
    array: 0,
    string: 0,
    number: 0,
    boolean: 0,
    null: 0,
  };
  let nodes = 0;
  let keys = 0;
  let maxDepth = 0;

  const walk = (v: JsonValue, depth: number) => {
    nodes += 1;
    counts[jsonTypeOf(v)] += 1;
    maxDepth = Math.max(maxDepth, depth);
    if (Array.isArray(v)) {
      v.forEach((item) => walk(item, depth + 1));
    } else if (isContainer(v)) {
      const entries = Object.entries(v);
      keys += entries.length;
      entries.forEach(([, item]) => walk(item, depth + 1));
    }
  };
  walk(value, 1);
  return { nodes, keys, maxDepth, counts };
}

/** Short display string for a leaf value. */
export function formatLeaf(value: JsonValue): string {
  if (value === null) return "null";
  if (typeof value === "string") return `"${value}"`;
  return String(value);
}

export interface JsonTreeNode {
  id: string;
  /** Object key, array index as string, or "root". */
  key: string;
  type: JsonType;
  /** Leaf value (undefined for containers). */
  value: JsonValue | undefined;
  childCount: number;
  depth: number;
  children: JsonTreeNode[];
}

export function buildTree(value: JsonValue, key = "root", depth = 0, path = "$"): JsonTreeNode {
  const type = jsonTypeOf(value);
  const node: JsonTreeNode = {
    id: path,
    key,
    type,
    value: isContainer(value) ? undefined : value,
    childCount: 0,
    depth,
    children: [],
  };
  if (Array.isArray(value)) {
    node.children = value.map((item, i) =>
      buildTree(item, String(i), depth + 1, `${path}[${i}]`),
    );
  } else if (isContainer(value)) {
    node.children = Object.entries(value).map(([k, item]) =>
      buildTree(item, k, depth + 1, `${path}.${k}`),
    );
  }
  node.childCount = node.children.length;
  return node;
}

/* ------------------------------------------------------------------ */
/* Graph layout (jsoncrack-style boxes, columns by depth)              */
/* ------------------------------------------------------------------ */

export const GRAPH_NODE_WIDTH = 260;
export const GRAPH_COLUMN_GAP = 96;
export const GRAPH_ROW_HEIGHT = 22;
export const GRAPH_HEADER_HEIGHT = 30;
export const GRAPH_NODE_GAP = 24;
export const GRAPH_MAX_ROWS_PER_NODE = 14;
export const GRAPH_DEFAULT_MAX_NODES = 300;

export interface GraphRow {
  key: string;
  /** Display text for leaf values; empty for container rows. */
  display: string;
  type: JsonType;
  /** Child box id when this row points at a container. */
  childId: string | null;
}

export interface GraphNode {
  id: string;
  title: string;
  type: JsonType;
  rows: GraphRow[];
  /** Entries hidden because of the per-node row cap. */
  hiddenRows: number;
  depth: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GraphEdge {
  fromId: string;
  toId: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

export interface GraphLayout {
  nodes: GraphNode[];
  edges: GraphEdge[];
  width: number;
  height: number;
  /** True when nodes/rows were dropped because of the caps. */
  truncated: boolean;
  totalContainers: number;
}

interface PendingNode {
  node: GraphNode;
  children: PendingNode[];
  subtreeHeight: number;
}

function countContainers(value: JsonValue): number {
  if (!isContainer(value)) return 0;
  let total = 1;
  const items = Array.isArray(value) ? value : Object.values(value);
  items.forEach((item) => {
    total += countContainers(item);
  });
  return total;
}

/**
 * Lay out JSON as boxes: one box per object/array, primitive entries as
 * rows inside their parent box, columns by depth, children stacked
 * vertically. Rendering is capped (maxNodes boxes, rows per box) so huge
 * documents stay usable; `truncated` reports when anything was dropped.
 */
export interface GraphLabels {
  /** e.g. "[ 3 items ]" for an array row. */
  arrayItems: (count: number) => string;
  /** e.g. "{ 3 keys }" for an object row. */
  objectKeys: (count: number) => string;
  /** Row shown when entries were hidden by the per-node cap. */
  hiddenRows: (count: number) => string;
}

const defaultGraphLabels: GraphLabels = {
  arrayItems: (count) => `[ ${count} ]`,
  objectKeys: (count) => `{ ${count} }`,
  hiddenRows: (count) => `… +${count}`,
};

export function layoutJsonGraph(
  value: JsonValue,
  maxNodes = GRAPH_DEFAULT_MAX_NODES,
  labels: GraphLabels = defaultGraphLabels,
): GraphLayout {
  const totalContainers = countContainers(value);
  let budget = maxNodes;
  let truncated = false;
  let idCounter = 0;

  const build = (v: JsonValue, title: string, depth: number): PendingNode | null => {
    if (budget <= 0) {
      truncated = true;
      return null;
    }
    budget -= 1;
    idCounter += 1;
    const id = `n${idCounter}`;
    const type = jsonTypeOf(v);
    const rows: GraphRow[] = [];
    const children: PendingNode[] = [];
    let hiddenRows = 0;

    if (isContainer(v)) {
      const entries: [string, JsonValue][] = Array.isArray(v)
        ? v.map((item, i) => [String(i), item])
        : Object.entries(v);
      entries.forEach(([key, item], index) => {
        if (index >= GRAPH_MAX_ROWS_PER_NODE) {
          hiddenRows += 1;
          truncated = true;
          return;
        }
        if (isContainer(item)) {
          const child = build(item, key, depth + 1);
          rows.push({
            key,
            display: Array.isArray(item)
              ? labels.arrayItems(item.length)
              : labels.objectKeys(Object.keys(item).length),
            type: jsonTypeOf(item),
            childId: child ? child.node.id : null,
          });
          if (child) children.push(child);
          else truncated = true;
        } else {
          rows.push({ key, display: formatLeaf(item), type: jsonTypeOf(item), childId: null });
        }
      });
    } else {
      rows.push({ key: title, display: formatLeaf(v), type, childId: null });
    }
    if (hiddenRows > 0) {
      rows.push({
        key: "…",
        display: labels.hiddenRows(hiddenRows),
        type: "null",
        childId: null,
      });
    }

    const height = GRAPH_HEADER_HEIGHT + Math.max(rows.length, 1) * GRAPH_ROW_HEIGHT + 8;
    const node: GraphNode = {
      id,
      title,
      type,
      rows,
      hiddenRows,
      depth,
      x: depth * (GRAPH_NODE_WIDTH + GRAPH_COLUMN_GAP),
      y: 0,
      width: GRAPH_NODE_WIDTH,
      height,
    };
    const childrenHeight =
      children.length === 0
        ? 0
        : children.reduce((sum, c) => sum + c.subtreeHeight, 0) +
          (children.length - 1) * GRAPH_NODE_GAP;
    return { node, children, subtreeHeight: Math.max(height, childrenHeight) };
  };

  const root = build(value, "root", 0);
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  const place = (pending: PendingNode, top: number) => {
    const { node, children, subtreeHeight } = pending;
    node.y = top + (subtreeHeight - node.height) / 2;
    nodes.push(node);
    const childrenHeight =
      children.length === 0
        ? 0
        : children.reduce((sum, c) => sum + c.subtreeHeight, 0) +
          (children.length - 1) * GRAPH_NODE_GAP;
    let childTop = top + (subtreeHeight - childrenHeight) / 2;
    children.forEach((child) => {
      place(child, childTop);
      childTop += child.subtreeHeight + GRAPH_NODE_GAP;
      const rowIndex = node.rows.findIndex((r) => r.childId === child.node.id);
      edges.push({
        fromId: node.id,
        toId: child.node.id,
        fromX: node.x + node.width,
        fromY:
          node.y +
          GRAPH_HEADER_HEIGHT +
          (rowIndex >= 0 ? rowIndex : 0) * GRAPH_ROW_HEIGHT +
          GRAPH_ROW_HEIGHT / 2,
        toX: child.node.x,
        toY: child.node.y + child.node.height / 2,
      });
    });
  };

  if (root) place(root, 0);

  const width =
    nodes.length === 0
      ? 0
      : Math.max(...nodes.map((n) => n.x + n.width)) + 8;
  const height = root ? root.subtreeHeight + 8 : 0;
  if (totalContainers > nodes.filter((n) => n.type === "object" || n.type === "array").length) {
    truncated = true;
  }
  return { nodes, edges, width, height, truncated, totalContainers };
}
