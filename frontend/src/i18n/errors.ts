import type { MessageKey, TranslateFn, TranslateParams } from "./dictionaries";

/**
 * Error carrying an i18n message key instead of display text, so utils can
 * throw without knowing the UI language. Localize at the UI layer with
 * localizeError().
 */
export class LocalizedError extends Error {
  readonly messageKey: MessageKey;
  readonly params?: TranslateParams;

  constructor(messageKey: MessageKey, params?: TranslateParams) {
    super(messageKey);
    this.name = "LocalizedError";
    this.messageKey = messageKey;
    this.params = params;
  }
}

export function localizeError(err: unknown, t: TranslateFn): string {
  if (err instanceof LocalizedError) return t(err.messageKey, err.params);
  return t("common.error");
}
