import { describe, expect, it } from "vitest";
import { LocalizedError } from "../i18n/errors";
import { parsePageRange, toLocalizedError } from "./pdf";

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
    expect(() => parsePageRange("", 10)).toThrowError(
      expect.objectContaining({ messageKey: "pdf.error.rangeEmpty" }),
    );
    expect(() => parsePageRange("   ", 10)).toThrow(LocalizedError);
  });

  it("rejects out-of-range pages", () => {
    expect(() => parsePageRange("0", 10)).toThrowError(
      expect.objectContaining({
        messageKey: "pdf.error.rangeOutOfBounds",
        params: { token: "0", total: 10 },
      }),
    );
    expect(() => parsePageRange("11", 10)).toThrow(LocalizedError);
    expect(() => parsePageRange("8-11", 10)).toThrow(LocalizedError);
  });

  it("rejects reversed ranges and garbage", () => {
    expect(() => parsePageRange("5-2", 10)).toThrowError(
      expect.objectContaining({
        messageKey: "pdf.error.rangeReversed",
        params: { token: "5-2" },
      }),
    );
    expect(() => parsePageRange("abc", 10)).toThrowError(
      expect.objectContaining({
        messageKey: "pdf.error.rangeFormat",
        params: { token: "abc" },
      }),
    );
    expect(() => parsePageRange("1-a", 10)).toThrow(LocalizedError);
  });
});

describe("toLocalizedError", () => {
  it("maps encryption errors to the encrypted-file message key", () => {
    expect(
      toLocalizedError(new Error("Input document is encrypted")).messageKey,
    ).toBe("common.encryptedFile");
    const passwordError = new Error("No password given");
    passwordError.name = "PasswordException";
    expect(toLocalizedError(passwordError).messageKey).toBe(
      "common.encryptedFile",
    );
  });

  it("passes through our own LocalizedErrors unchanged", () => {
    const own = new LocalizedError("pdf.error.rangeEmpty");
    expect(toLocalizedError(own)).toBe(own);
  });

  it("falls back to the invalid-file message key", () => {
    expect(toLocalizedError(new Error("boom")).messageKey).toBe(
      "common.invalidFile",
    );
    expect(toLocalizedError("boom").messageKey).toBe("common.invalidFile");
  });
});
