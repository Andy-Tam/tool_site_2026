import { describe, expect, it } from "vitest";
import { parsePageRange, toolErrorMessage } from "./pdf";

describe("parsePageRange", () => {
  it("parses single pages and ranges into 0-based indices", () => {
    expect(parsePageRange("1-3, 5", 10)).toEqual([0, 1, 2, 4]);
    expect(parsePageRange("2", 10)).toEqual([1]);
    expect(parsePageRange(" 3 - 4 , 1 ", 10)).toEqual([2, 3, 0]);
  });

  it("removes duplicates while preserving order", () => {
    expect(parsePageRange("1-3, 2, 3-4", 10)).toEqual([0, 1, 2, 3]);
  });

  it("rejects empty input", () => {
    expect(() => parsePageRange("", 10)).toThrow();
    expect(() => parsePageRange("   ", 10)).toThrow();
  });

  it("rejects out-of-range pages", () => {
    expect(() => parsePageRange("0", 10)).toThrow();
    expect(() => parsePageRange("11", 10)).toThrow();
    expect(() => parsePageRange("8-11", 10)).toThrow();
  });

  it("rejects reversed ranges and garbage", () => {
    expect(() => parsePageRange("5-2", 10)).toThrow();
    expect(() => parsePageRange("abc", 10)).toThrow();
    expect(() => parsePageRange("1-a", 10)).toThrow();
  });
});

describe("toolErrorMessage", () => {
  it("maps encryption errors to a friendly message", () => {
    expect(
      toolErrorMessage(new Error("Input document is encrypted")),
    ).toContain("密碼");
  });

  it("passes through our own zh-Hant messages", () => {
    expect(toolErrorMessage(new Error("請輸入頁數範圍"))).toBe(
      "請輸入頁數範圍",
    );
  });

  it("falls back to a generic message", () => {
    expect(toolErrorMessage(new Error("boom"))).toContain("無法讀取");
  });
});
