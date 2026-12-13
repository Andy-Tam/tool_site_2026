import { describe, expect, it } from "vitest";
import { dictionaries, translate } from "./dictionaries";
import { detectLanguage, isLanguage } from "./language";
import { LocalizedError, localizeError } from "./errors";

describe("dictionaries", () => {
  it("have identical keys in all three languages", () => {
    const enKeys = Object.keys(dictionaries.en).sort();
    expect(Object.keys(dictionaries["zh-Hant"]).sort()).toEqual(enKeys);
    expect(Object.keys(dictionaries["zh-Hans"]).sort()).toEqual(enKeys);
  });

  it("have no empty strings", () => {
    for (const dict of Object.values(dictionaries)) {
      for (const [key, value] of Object.entries(dict)) {
        expect(value.trim(), key).not.toBe("");
      }
    }
  });

  it("cover all 17 tools with name and description", () => {
    const toolKeys = Object.keys(dictionaries.en).filter((k) =>
      k.startsWith("tool."),
    );
    expect(toolKeys).toHaveLength(34);
  });
});

describe("translate", () => {
  it("returns the string for the selected language", () => {
    expect(translate("en", "nav.home")).toBe("Home");
    expect(translate("zh-Hant", "nav.home")).toBe("首頁");
    expect(translate("zh-Hans", "nav.home")).toBe("首页");
  });

  it("interpolates {placeholders}", () => {
    expect(
      translate("en", "language.current", { language: "English" }),
    ).toBe("Current language: English");
    expect(
      translate("zh-Hans", "language.current", { language: "简体中文" }),
    ).toContain("简体中文");
  });

  it("leaves unknown placeholders untouched", () => {
    expect(translate("en", "language.current")).toContain("{language}");
  });
});

describe("detectLanguage", () => {
  it("maps Traditional Chinese tags", () => {
    expect(detectLanguage("zh-TW")).toBe("zh-Hant");
    expect(detectLanguage("zh-HK")).toBe("zh-Hant");
    expect(detectLanguage("zh-Hant")).toBe("zh-Hant");
    expect(detectLanguage("zh-MO")).toBe("zh-Hant");
  });

  it("maps Simplified Chinese tags", () => {
    expect(detectLanguage("zh-CN")).toBe("zh-Hans");
    expect(detectLanguage("zh-SG")).toBe("zh-Hans");
    expect(detectLanguage("zh-Hans")).toBe("zh-Hans");
    expect(detectLanguage("zh")).toBe("zh-Hans");
  });

  it("maps English and rejects unsupported tags", () => {
    expect(detectLanguage("en")).toBe("en");
    expect(detectLanguage("en-GB")).toBe("en");
    expect(detectLanguage("ja")).toBeNull();
    expect(detectLanguage(null)).toBeNull();
    expect(detectLanguage(undefined)).toBeNull();
  });
});

describe("isLanguage", () => {
  it("accepts only supported saved values", () => {
    expect(isLanguage("en")).toBe(true);
    expect(isLanguage("zh-Hant")).toBe(true);
    expect(isLanguage("zh-Hans")).toBe(true);
    expect(isLanguage("fr")).toBe(false);
    expect(isLanguage(null)).toBe(false);
  });
});

describe("LocalizedError", () => {
  it("localizes through the translate function", () => {
    const err = new LocalizedError("common.encryptedFile");
    expect(localizeError(err, (key) => translate("en", key))).toContain(
      "password-protected",
    );
    expect(localizeError(err, (key) => translate("zh-Hans", key))).toContain(
      "密码保护",
    );
  });

  it("falls back to the generic error for unknown errors", () => {
    expect(
      localizeError(new Error("boom"), (key) => translate("en", key)),
    ).toBe(translate("en", "common.error"));
  });
});
