import { LocalizedError } from "../i18n/errors";

export type UrlEncodeMode = "component" | "uri";

/** Carries an i18n message key; localize with localizeError() at the UI layer. */
export class UrlCodecError extends LocalizedError {}

export function encodeUrl(text: string, mode: UrlEncodeMode): string {
  return mode === "component" ? encodeURIComponent(text) : encodeURI(text);
}

export function decodeUrl(text: string, mode: UrlEncodeMode): string {
  try {
    return mode === "component" ? decodeURIComponent(text) : decodeURI(text);
  } catch {
    throw new UrlCodecError("dev.url.errorDecode");
  }
}

export interface QueryParam {
  key: string;
  value: string;
}

export interface UrlBreakdown {
  protocol: string;
  host: string;
  hostname: string;
  port: string;
  pathname: string;
  search: string;
  hash: string;
  origin: string;
  queryParams: QueryParam[];
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** Parse a URL into its parts; returns null when the text is not a URL. */
export function parseUrlBreakdown(text: string): UrlBreakdown | null {
  let url: URL;
  try {
    url = new URL(text.trim());
  } catch {
    return null;
  }
  const queryParams: QueryParam[] = [];
  url.searchParams.forEach((value, key) => {
    queryParams.push({ key, value });
  });
  return {
    protocol: url.protocol,
    host: url.host,
    hostname: url.hostname,
    port: url.port,
    pathname: safeDecode(url.pathname),
    search: url.search,
    hash: safeDecode(url.hash),
    origin: url.origin,
    queryParams,
  };
}
