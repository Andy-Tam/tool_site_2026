import { LocalizedError } from "../i18n/errors";

const BASE64_RE = /^[A-Za-z0-9+/]*={0,2}$/;
const BASE64_URL_RE = /^[A-Za-z0-9_-]*={0,2}$/;

/** Carries an i18n message key; localize with localizeError() at the UI layer. */
export class Base64Error extends LocalizedError {}

/** Encode bytes to Base64 (standard or URL-safe), chunked for large inputs. */
export function bytesToBase64(bytes: Uint8Array, urlSafe = false): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  const encoded = btoa(binary);
  return urlSafe
    ? encoded.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
    : encoded;
}

/**
 * Decode Base64 (standard or URL-safe, padding optional, whitespace ignored).
 * Throws Base64Error on invalid input.
 */
export function base64ToBytes(input: string): Uint8Array {
  const cleaned = input.replace(/\s/g, "");
  if (cleaned === "") return new Uint8Array(0);
  if (!BASE64_RE.test(cleaned) && !BASE64_URL_RE.test(cleaned)) {
    throw new Base64Error("dev.base64.errorInvalidChars");
  }
  const standard = cleaned.replace(/-/g, "+").replace(/_/g, "/");
  const unpadded = standard.replace(/=+$/, "");
  if (unpadded.length % 4 === 1) {
    throw new Base64Error("dev.base64.errorInvalidLength");
  }
  const padded = unpadded + "=".repeat((4 - (unpadded.length % 4)) % 4);
  let binary: string;
  try {
    binary = atob(padded);
  } catch {
    throw new Base64Error("dev.base64.errorDecode");
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/** UTF-8 safe text -> Base64. */
export function textToBase64(text: string, urlSafe = false): string {
  return bytesToBase64(new TextEncoder().encode(text), urlSafe);
}

/** Base64 -> UTF-8 text. Throws Base64Error if invalid or not UTF-8. */
export function base64ToText(input: string): string {
  const bytes = base64ToBytes(input);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Base64Error("dev.base64.errorNotUtf8");
  }
}

export interface ExtractedBase64 {
  base64: string;
  /** MIME type from a data URI prefix, if present. */
  mimeType: string | null;
}

/** Accept either raw Base64 or a full data URI and split off the prefix. */
export function extractBase64(input: string): ExtractedBase64 {
  const trimmed = input.trim();
  const match = /^data:([^;,]*)(;base64)?,([\s\S]*)$/.exec(trimmed);
  if (match) {
    if (!match[2]) {
      throw new Base64Error("dev.base64.errorNotBase64DataUri");
    }
    return { base64: match[3], mimeType: match[1] || null };
  }
  return { base64: trimmed, mimeType: null };
}

export function toDataUri(base64: string, mimeType: string): string {
  return `data:${mimeType || "application/octet-stream"};base64,${base64}`;
}
