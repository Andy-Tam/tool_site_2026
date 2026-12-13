import { describe, expect, it } from "vitest";
import { countWords, formatReadingTime } from "./word-count";

describe("countWords", () => {
  it("counts English text", () => {
    const stats = countWords("Hello world. This is a test!");
    expect(stats.words).toBe(6);
    expect(stats.sentences).toBe(2);
    expect(stats.cjkCharacters).toBe(0);
    expect(stats.paragraphs).toBe(1);
    expect(stats.lines).toBe(1);
  });

  it("counts CJK characters separately from words", () => {
    const stats = countWords("你好，世界。Hello 世界");
    expect(stats.cjkCharacters).toBe(6);
    expect(stats.words).toBe(1);
    expect(stats.sentences).toBe(1);
  });

  it("counts paragraphs and lines", () => {
    const stats = countWords("第一段\n第二行\n\n第二段");
    expect(stats.paragraphs).toBe(2);
    expect(stats.lines).toBe(4);
  });

  it("handles empty text", () => {
    const stats = countWords("");
    expect(stats.characters).toBe(0);
    expect(stats.sentences).toBe(0);
    expect(stats.paragraphs).toBe(0);
    expect(stats.lines).toBe(0);
    expect(stats.readingTimeMinutes).toBe(0);
  });

  it("excludes whitespace from charactersNoSpaces", () => {
    const stats = countWords("a b\tc\nd");
    expect(stats.characters).toBe(7);
    expect(stats.charactersNoSpaces).toBe(4);
  });
});

describe("formatReadingTime", () => {
  it("formats minutes", () => {
    expect(formatReadingTime(0)).toBe("0 分鐘");
    expect(formatReadingTime(0.5)).toBe("少於 1 分鐘");
    expect(formatReadingTime(2.2)).toBe("約 3 分鐘");
  });
});
