export type Language = "en" | "zh-Hant" | "zh-Hans";

export const LANGUAGES: { value: Language; label: string; shortLabel: string }[] = [
  { value: "en", label: "English", shortLabel: "EN" },
  { value: "zh-Hant", label: "繁體中文", shortLabel: "繁" },
  { value: "zh-Hans", label: "简体中文", shortLabel: "简" },
];

export const LANGUAGE_STORAGE_KEY = "language";

export function isLanguage(value: string | null | undefined): value is Language {
  return value === "en" || value === "zh-Hant" || value === "zh-Hans";
}

/** Map a BCP-47 browser language tag to a supported language. */
export function detectLanguage(tag: string | null | undefined): Language | null {
  if (!tag) return null;
  const t = tag.toLowerCase();
  if (t.startsWith("en")) return "en";
  if (t.startsWith("zh")) {
    if (t.includes("hant") || t.includes("-tw") || t.includes("-hk") || t.includes("-mo")) return "zh-Hant";
    return "zh-Hans"; // zh, zh-CN, zh-SG, zh-Hans
  }
  return null;
}

export function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isLanguage(saved)) return saved;
  } catch { /* storage unavailable */ }
  const detected = detectLanguage(typeof navigator !== "undefined" ? navigator.language : null);
  return detected ?? "zh-Hant";
}
