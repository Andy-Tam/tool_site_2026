import { describe, expect, it } from "vitest";
import { convertUnit, formatNumber } from "./units";

describe("convertUnit", () => {
  it("converts length", () => {
    expect(convertUnit("length", 1, "km", "m")).toBe(1000);
    expect(convertUnit("length", 1, "in", "cm")).toBeCloseTo(2.54);
    expect(convertUnit("length", 1, "mi", "km")).toBeCloseTo(1.609344);
  });

  it("converts weight", () => {
    expect(convertUnit("weight", 1, "lb", "kg")).toBeCloseTo(0.45359237);
    expect(convertUnit("weight", 1, "catty", "g")).toBeCloseTo(604.8);
  });

  it("converts temperature with offset", () => {
    expect(convertUnit("temperature", 0, "c", "f")).toBe(32);
    expect(convertUnit("temperature", 100, "c", "f")).toBe(212);
    expect(convertUnit("temperature", 32, "f", "c")).toBe(0);
    expect(convertUnit("temperature", 0, "c", "k")).toBeCloseTo(273.15);
    expect(convertUnit("temperature", -40, "c", "f")).toBe(-40);
  });

  it("distinguishes decimal and binary data units", () => {
    expect(convertUnit("data", 1, "gb", "mb")).toBe(1000);
    expect(convertUnit("data", 1, "gib", "mib")).toBe(1024);
  });

  it("returns NaN for invalid input", () => {
    expect(convertUnit("length", NaN, "m", "cm")).toBeNaN();
    expect(convertUnit("length", 1, "nope", "cm")).toBeNaN();
  });
});

describe("formatNumber", () => {
  it("formats plain numbers", () => {
    expect(formatNumber(1000)).toBe("1,000");
    expect(formatNumber(2.54)).toBe("2.54");
    expect(formatNumber(0)).toBe("0");
  });

  it("uses exponential notation for extremes", () => {
    expect(formatNumber(1e20)).toContain("e+20");
    expect(formatNumber(NaN)).toBe("—");
  });
});
