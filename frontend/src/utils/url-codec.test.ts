import { describe, expect, it } from "vitest";
import { UrlCodecError, decodeUrl, encodeUrl, parseUrlBreakdown } from "./url-codec";

describe("encode modes", () => {
  const url = "https://example.com/搜尋?q=你好 world&x=1+2#章節";

  it("component mode encodes everything including / ? & =", () => {
    const encoded = encodeUrl(url, "component");
    expect(encoded).not.toContain("://");
    expect(encoded).toContain("%3A%2F%2F");
    expect(decodeUrl(encoded, "component")).toBe(url);
  });

  it("uri mode keeps URL structure characters", () => {
    const encoded = encodeUrl(url, "uri");
    expect(encoded.startsWith("https://example.com/")).toBe(true);
    expect(encoded).toContain("?q=");
    expect(encoded).toContain("&x=1+2#");
    expect(encoded).not.toContain("搜尋");
    expect(decodeUrl(encoded, "uri")).toBe(url);
  });

  it("encodes reserved characters differently per mode", () => {
    expect(encodeUrl("a/b?c=d&e", "component")).toBe("a%2Fb%3Fc%3Dd%26e");
    expect(encodeUrl("a/b?c=d&e", "uri")).toBe("a/b?c=d&e");
  });
});

describe("decode errors", () => {
  it("throws on malformed percent encoding", () => {
    expect(() => decodeUrl("%ZZ", "component")).toThrow(UrlCodecError);
    expect(() => decodeUrl("%E4%BD", "component")).toThrow(UrlCodecError);
    expect(() => decodeUrl("100%", "uri")).toThrow(UrlCodecError);
  });
});

describe("parseUrlBreakdown", () => {
  it("breaks down a full URL with query params", () => {
    const result = parseUrlBreakdown(
      "https://example.com:8080/path/%E4%BD%A0%E5%A5%BD?q=hello+world&tag=a&tag=b&empty=#section",
    );
    expect(result).not.toBeNull();
    expect(result?.protocol).toBe("https:");
    expect(result?.host).toBe("example.com:8080");
    expect(result?.hostname).toBe("example.com");
    expect(result?.port).toBe("8080");
    expect(result?.pathname).toBe("/path/你好");
    expect(result?.hash).toBe("#section");
    expect(result?.origin).toBe("https://example.com:8080");
    expect(result?.queryParams).toEqual([
      { key: "q", value: "hello world" },
      { key: "tag", value: "a" },
      { key: "tag", value: "b" },
      { key: "empty", value: "" },
    ]);
  });

  it("returns null for non-URLs", () => {
    expect(parseUrlBreakdown("你好 world")).toBeNull();
    expect(parseUrlBreakdown("")).toBeNull();
    expect(parseUrlBreakdown("example.com/no-scheme")).toBeNull();
  });
});
