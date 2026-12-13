export type WifiEncryption = "WPA" | "WEP" | "nopass";

export interface WifiPayloadInput {
  ssid: string;
  password: string;
  encryption: WifiEncryption;
  hidden: boolean;
}

export interface EmailPayloadInput {
  to: string;
  subject: string;
  body: string;
}

export interface SmsPayloadInput {
  number: string;
  message: string;
}

/** Escape the special characters defined by the Wi-Fi QR format. */
export function escapeWifiValue(value: string): string {
  return value.replace(/([\\;,:"'])/g, "\\$1");
}

export function buildWifiPayload(input: WifiPayloadInput): string {
  const parts = [
    `T:${input.encryption}`,
    `S:${escapeWifiValue(input.ssid)}`,
  ];
  if (input.encryption !== "nopass") {
    parts.push(`P:${escapeWifiValue(input.password)}`);
  }
  if (input.hidden) parts.push("H:true");
  return `WIFI:${parts.join(";")};;`;
}

export function buildEmailPayload(input: EmailPayloadInput): string {
  const params: string[] = [];
  if (input.subject !== "") {
    params.push(`subject=${encodeURIComponent(input.subject)}`);
  }
  if (input.body !== "") {
    params.push(`body=${encodeURIComponent(input.body)}`);
  }
  const query = params.length > 0 ? `?${params.join("&")}` : "";
  return `mailto:${input.to.trim()}${query}`;
}

/** Keep a leading + and digits only, as tel:/sms: URIs expect. */
export function normalizePhoneNumber(number: string): string {
  const trimmed = number.trim();
  const digits = trimmed.replace(/\D/g, "");
  return trimmed.startsWith("+") ? `+${digits}` : digits;
}

export function buildTelPayload(number: string): string {
  return `tel:${normalizePhoneNumber(number)}`;
}

export function buildSmsPayload(input: SmsPayloadInput): string {
  const number = normalizePhoneNumber(input.number);
  if (input.message === "") return `sms:${number}`;
  // "?&body=" is understood by both iOS and Android.
  return `sms:${number}?&body=${encodeURIComponent(input.message)}`;
}
