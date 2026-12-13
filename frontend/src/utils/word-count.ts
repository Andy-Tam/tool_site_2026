import type { TranslateFn } from "../i18n/dictionaries";

export interface WordCountStats {
  /** All characters, including whitespace. */
  characters: number;
  /** Characters excluding whitespace. */
  charactersNoSpaces: number;
  /** English/Latin words (sequences of letters, digits, apostrophes, hyphens). */
  words: number;
  /** CJK characters (Han, Hiragana, Katakana, Hangul). */
  cjkCharacters: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  /** Estimated reading time in minutes. */
  readingTimeMinutes: number;
}

const CJK_RE =
  /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u3040-\u309f\u30a0-\u30ff\uac00-\ud7af]/g;
const WORD_RE = /[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g;
const SENTENCE_RE = /[.!?。！？…]+/g;

export function countWords(text: string): WordCountStats {
  const characters = [...text].length;
  const charactersNoSpaces = [...text.replace(/\s/g, "")].length;
  const words = text.match(WORD_RE)?.length ?? 0;
  const cjkCharacters = text.match(CJK_RE)?.length ?? 0;
  const sentences =
    text.trim() === "" ? 0 : (text.match(SENTENCE_RE)?.length ?? 0) || 1;
  const paragraphs =
    text.trim() === ""
      ? 0
      : text.split(/\n\s*\n/).filter((p) => p.trim() !== "").length;
  const lines = text === "" ? 0 : text.split("\n").length;
  // ~400 CJK chars/min or ~200 English words/min, whichever dominates.
  const readingTimeMinutes = Math.max(
    cjkCharacters / 400,
    words / 200,
    charactersNoSpaces === 0 ? 0 : 0.1,
  );
  return {
    characters,
    charactersNoSpaces,
    words,
    cjkCharacters,
    sentences,
    paragraphs,
    lines,
    readingTimeMinutes,
  };
}

export function formatReadingTime(minutes: number, t: TranslateFn): string {
  if (minutes <= 0) return t("dev.wordCounter.readingTimeZero");
  if (minutes < 1) return t("dev.wordCounter.readingTimeLessThanOne");
  return t("dev.wordCounter.readingTimeAbout", { minutes: Math.ceil(minutes) });
}
