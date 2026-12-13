import type { Language } from "./language";
import { commonEn } from "./messages/common.en";
import { commonZhHans } from "./messages/common.zh-Hans";
import { commonZhHant } from "./messages/common.zh-Hant";
import { devEn } from "./messages/dev.en";
import { devZhHans } from "./messages/dev.zh-Hans";
import { devZhHant } from "./messages/dev.zh-Hant";
import { footerEn } from "./messages/footer.en";
import { footerZhHans } from "./messages/footer.zh-Hans";
import { footerZhHant } from "./messages/footer.zh-Hant";
import { pdfEn } from "./messages/pdf.en";
import { pdfZhHans } from "./messages/pdf.zh-Hans";
import { pdfZhHant } from "./messages/pdf.zh-Hant";

const en = { ...commonEn, ...pdfEn, ...devEn, ...footerEn };
const zhHant = { ...commonZhHant, ...pdfZhHant, ...devZhHant, ...footerZhHant };
const zhHans = { ...commonZhHans, ...pdfZhHans, ...devZhHans, ...footerZhHans };

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;

export const dictionaries: Record<Language, Messages> = {
  en,
  "zh-Hant": zhHant,
  "zh-Hans": zhHans,
};

export type TranslateParams = Record<string, string | number>;

/** Pure translation with {placeholder} interpolation (unit-tested). */
export function translate(
  language: Language,
  key: MessageKey,
  params?: TranslateParams,
): string {
  const template = dictionaries[language][key] ?? dictionaries["zh-Hant"][key] ?? key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

export type TranslateFn = (key: MessageKey, params?: TranslateParams) => string;
