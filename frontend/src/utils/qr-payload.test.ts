import { describe, expect, it } from "vitest";
import {
  buildEmailPayload,
  buildSmsPayload,
  buildTelPayload,
  buildWifiPayload,
  escapeWifiValue,
} from "./qr-payload";

describe("buildWifiPayload", () => {
  it("builds a WPA payload", () => {
    expect(
      buildWifiPayload({ ssid: "HomeNet", password: "secret123", encryption: "WPA", hidden: false }),
    ).toBe("WIFI:T:WPA;S:HomeNet;P:secret123;;");
  });

  it("escapes special characters in SSID and password", () => {
    expect(
      buildWifiPayload({ ssid: 'a;b,c:d"e\\f', password: "p;w", encryption: "WPA", hidden: false }),
    ).toBe('WIFI:T:WPA;S:a\\;b\\,c\\:d\\"e\\\\f;P:p\\;w;;');
  });

  it("omits password for open networks and marks hidden SSIDs", () => {
    expect(
      buildWifiPayload({ ssid: "Cafe", password: "ignored", encryption: "nopass", hidden: true }),
    ).toBe("WIFI:T:nopass;S:Cafe;H:true;;");
  });

  it("supports WEP", () => {
    expect(
      buildWifiPayload({ ssid: "Old", password: "abcde", encryption: "WEP", hidden: false }),
    ).toBe("WIFI:T:WEP;S:Old;P:abcde;;");
  });
});

describe("escapeWifiValue", () => {
  it("escapes backslash, semicolon, comma, colon and quotes", () => {
    expect(escapeWifiValue("\\;,:'\"")).toBe("\\\\\\;\\,\\:\\'\\\"");
  });
});

describe("buildEmailPayload", () => {
  it("builds mailto with encoded subject and body", () => {
    expect(buildEmailPayload({ to: "a@example.com", subject: "你好 world", body: "line1\nline2" })).toBe(
      `mailto:a@example.com?subject=${encodeURIComponent("你好 world")}&body=${encodeURIComponent("line1\nline2")}`,
    );
  });

  it("omits empty params", () => {
    expect(buildEmailPayload({ to: "a@example.com", subject: "", body: "" })).toBe(
      "mailto:a@example.com",
    );
  });
});

describe("phone payloads", () => {
  it("normalizes tel numbers", () => {
    expect(buildTelPayload("+852 9123-4567")).toBe("tel:+85291234567");
    expect(buildTelPayload("9123 4567")).toBe("tel:91234567");
  });

  it("builds sms with and without message", () => {
    expect(buildSmsPayload({ number: "+852 9123 4567", message: "你好" })).toBe(
      `sms:+85291234567?&body=${encodeURIComponent("你好")}`,
    );
    expect(buildSmsPayload({ number: "91234567", message: "" })).toBe("sms:91234567");
  });
});
