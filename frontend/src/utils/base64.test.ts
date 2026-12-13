import { describe, expect, it } from "vitest";
import {
  Base64Error,
  base64ToBytes,
  base64ToText,
  bytesToBase64,
  extractBase64,
  textToBase64,
  toDataUri,
} from "./base64";

describe("text roundtrip", () => {
  it("roundtrips Chinese / UTF-8 text", () => {
    const text = "你好，世界！🎉 Base64 測試";
    expect(base64ToText(textToBase64(text))).toBe(text);
  });

  it("encodes known values", () => {
    expect(textToBase64("hello")).toBe("aGVsbG8=");
    expect(textToBase64("你好")).toBe("5L2g5aW9");
    expect(base64ToText("aGVsbG8=")).toBe("hello");
  });

  it("handles empty input", () => {
    expect(textToBase64("")).toBe("");
    expect(base64ToText("")).toBe("");
    expect(base64ToBytes("  \n ")).toEqual(new Uint8Array(0));
  });
});

describe("URL-safe variant", () => {
  it("uses - and _ without padding, and decodes back", () => {
    const bytes = new Uint8Array([251, 255, 254]);
    const standard = bytesToBase64(bytes);
    const urlSafe = bytesToBase64(bytes, true);
    expect(standard).toContain("+");
    expect(urlSafe).not.toMatch(/[+/=]/);
    expect(base64ToBytes(urlSafe)).toEqual(bytes);
    expect(base64ToBytes(standard)).toEqual(bytes);
  });

  it("accepts missing padding and whitespace", () => {
    expect(base64ToText("aGVsbG8")).toBe("hello");
    expect(base64ToText("aGVs\nbG8= ")).toBe("hello");
  });
});

describe("invalid input", () => {
  it("rejects illegal characters", () => {
    expect(() => base64ToBytes("aGVsbG8!")).toThrow(Base64Error);
    expect(() => base64ToBytes("你好")).toThrow(Base64Error);
  });

  it("rejects impossible lengths", () => {
    expect(() => base64ToBytes("a")).toThrow(Base64Error);
    expect(() => base64ToBytes("abcde")).toThrow(Base64Error);
  });

  it("rejects non-UTF8 bytes as text but decodes as bytes", () => {
    const encoded = bytesToBase64(new Uint8Array([0xff, 0xfe, 0x00]));
    expect(base64ToBytes(encoded)).toEqual(new Uint8Array([0xff, 0xfe, 0x00]));
    expect(() => base64ToText(encoded)).toThrow(Base64Error);
  });
});

describe("data URI handling", () => {
  it("extracts base64 and mime from a data URI", () => {
    expect(extractBase64("data:image/png;base64,iVBORw0=")).toEqual({
      base64: "iVBORw0=",
      mimeType: "image/png",
    });
    expect(extractBase64("aGVsbG8=")).toEqual({ base64: "aGVsbG8=", mimeType: null });
  });

  it("rejects non-base64 data URIs", () => {
    expect(() => extractBase64("data:text/plain,hello")).toThrow(Base64Error);
  });

  it("builds data URIs", () => {
    expect(toDataUri("aGVsbG8=", "text/plain")).toBe("data:text/plain;base64,aGVsbG8=");
    expect(toDataUri("aGVsbG8=", "")).toBe(
      "data:application/octet-stream;base64,aGVsbG8=",
    );
  });
});

describe("large input", () => {
  it("roundtrips 200KB of bytes", () => {
    const bytes = new Uint8Array(200_000);
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = i % 256;
    expect(base64ToBytes(bytesToBase64(bytes))).toEqual(bytes);
  });
});
