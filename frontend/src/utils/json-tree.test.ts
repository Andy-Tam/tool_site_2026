import { describe, expect, it } from "vitest";
import {
  buildTree,
  jsonStats,
  layoutJsonGraph,
  parseJson,
  type JsonValue,
} from "./json-tree";

const sample: JsonValue = {
  name: "ANTRATA",
  tools: ["pdf", "qr"],
  meta: { free: true, count: 17, note: null },
};

describe("parseJson", () => {
  it("parses valid JSON", () => {
    const result = parseJson('{"a": [1, 2]}');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toEqual({ a: [1, 2] });
  });

  it("reports position, line and column for invalid JSON", () => {
    const result = parseJson('{\n  "a": 1,\n  bad\n}');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.length).toBeGreaterThan(0);
      // Position info depends on the JS engine message; when present it
      // must point at the offending line.
      if (result.position !== null) {
        expect(result.line).toBe(3);
        expect(result.column).not.toBeNull();
      }
    }
  });
});

describe("jsonStats", () => {
  it("counts nodes, keys, depth and types", () => {
    const stats = jsonStats(sample);
    // root, name, tools, pdf, qr, meta, free, count, note = 9
    expect(stats.nodes).toBe(9);
    expect(stats.keys).toBe(6); // name, tools, meta, free, count, note
    expect(stats.maxDepth).toBe(3);
    expect(stats.counts).toEqual({
      object: 2,
      array: 1,
      string: 3,
      number: 1,
      boolean: 1,
      null: 1,
    });
  });

  it("handles a primitive root", () => {
    const stats = jsonStats("hello");
    expect(stats.nodes).toBe(1);
    expect(stats.maxDepth).toBe(1);
    expect(stats.counts.string).toBe(1);
  });
});

describe("buildTree", () => {
  it("builds nested nodes with keys and child counts", () => {
    const tree = buildTree(sample);
    expect(tree.key).toBe("root");
    expect(tree.childCount).toBe(3);
    const tools = tree.children.find((c) => c.key === "tools");
    expect(tools?.type).toBe("array");
    expect(tools?.children.map((c) => c.value)).toEqual(["pdf", "qr"]);
    const name = tree.children.find((c) => c.key === "name");
    expect(name?.value).toBe("ANTRATA");
  });
});

describe("layoutJsonGraph", () => {
  it("places child boxes in the next column and links edges", () => {
    const layout = layoutJsonGraph(sample);
    // root + tools + meta = 3 boxes
    expect(layout.nodes).toHaveLength(3);
    expect(layout.edges).toHaveLength(2);
    const root = layout.nodes.find((n) => n.title === "root");
    const tools = layout.nodes.find((n) => n.title === "tools");
    expect(root?.x).toBe(0);
    expect(tools?.x).toBeGreaterThan(root?.x ?? 0);
    expect(layout.truncated).toBe(false);
    expect(layout.width).toBeGreaterThan(0);
    expect(layout.height).toBeGreaterThan(0);
    // No overlapping boxes in the same column.
    const column = layout.nodes.filter((n) => n.depth === 1).sort((a, b) => a.y - b.y);
    expect(column[0].y + column[0].height).toBeLessThanOrEqual(column[1].y);
  });

  it("renders a primitive root as a single box", () => {
    const layout = layoutJsonGraph(42);
    expect(layout.nodes).toHaveLength(1);
    expect(layout.nodes[0].rows[0].display).toBe("42");
  });

  it("caps the number of boxes for huge documents", () => {
    const big: JsonValue = {
      items: Array.from({ length: 500 }, (_, i) => ({ id: i, nested: { v: i } })),
    };
    const layout = layoutJsonGraph(big, 50);
    expect(layout.nodes.length).toBeLessThanOrEqual(50);
    expect(layout.truncated).toBe(true);
    expect(layout.totalContainers).toBeGreaterThan(50);
  });

  it("caps rows per box", () => {
    const wide: JsonValue = Object.fromEntries(
      Array.from({ length: 40 }, (_, i) => [`k${i}`, i]),
    );
    const layout = layoutJsonGraph(wide);
    expect(layout.nodes[0].hiddenRows).toBeGreaterThan(0);
    expect(layout.truncated).toBe(true);
  });
});
