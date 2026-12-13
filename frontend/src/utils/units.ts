import type { Language } from "../i18n/language";
import type { MessageKey } from "../i18n/dictionaries";

export interface UnitDef {
  id: string;
  /** i18n key for the localized display name; `symbol` stays untranslated. */
  labelKey: MessageKey;
  symbol: string;
  /** Multiply a value in this unit by `toBase` to get the category base unit. Unused for temperature. */
  toBase: number;
}

export interface UnitCategory {
  id: string;
  labelKey: MessageKey;
  units: UnitDef[];
}

export const unitCategories: UnitCategory[] = [
  {
    id: "length",
    labelKey: "dev.unitCategory.length",
    units: [
      { id: "mm", labelKey: "dev.unit.length.mm", symbol: "mm", toBase: 0.001 },
      { id: "cm", labelKey: "dev.unit.length.cm", symbol: "cm", toBase: 0.01 },
      { id: "m", labelKey: "dev.unit.length.m", symbol: "m", toBase: 1 },
      { id: "km", labelKey: "dev.unit.length.km", symbol: "km", toBase: 1000 },
      { id: "in", labelKey: "dev.unit.length.in", symbol: "in", toBase: 0.0254 },
      { id: "ft", labelKey: "dev.unit.length.ft", symbol: "ft", toBase: 0.3048 },
      { id: "yd", labelKey: "dev.unit.length.yd", symbol: "yd", toBase: 0.9144 },
      { id: "mi", labelKey: "dev.unit.length.mi", symbol: "mi", toBase: 1609.344 },
      { id: "nmi", labelKey: "dev.unit.length.nmi", symbol: "nmi", toBase: 1852 },
    ],
  },
  {
    id: "weight",
    labelKey: "dev.unitCategory.weight",
    units: [
      { id: "mg", labelKey: "dev.unit.weight.mg", symbol: "mg", toBase: 0.000001 },
      { id: "g", labelKey: "dev.unit.weight.g", symbol: "g", toBase: 0.001 },
      { id: "kg", labelKey: "dev.unit.weight.kg", symbol: "kg", toBase: 1 },
      { id: "t", labelKey: "dev.unit.weight.t", symbol: "t", toBase: 1000 },
      { id: "oz", labelKey: "dev.unit.weight.oz", symbol: "oz", toBase: 0.028349523125 },
      { id: "lb", labelKey: "dev.unit.weight.lb", symbol: "lb", toBase: 0.45359237 },
      { id: "catty", labelKey: "dev.unit.weight.catty", symbol: "斤", toBase: 0.6048 },
    ],
  },
  {
    id: "temperature",
    labelKey: "dev.unitCategory.temperature",
    units: [
      { id: "c", labelKey: "dev.unit.temperature.c", symbol: "°C", toBase: 1 },
      { id: "f", labelKey: "dev.unit.temperature.f", symbol: "°F", toBase: 1 },
      { id: "k", labelKey: "dev.unit.temperature.k", symbol: "K", toBase: 1 },
    ],
  },
  {
    id: "area",
    labelKey: "dev.unitCategory.area",
    units: [
      { id: "cm2", labelKey: "dev.unit.area.cm2", symbol: "cm²", toBase: 0.0001 },
      { id: "m2", labelKey: "dev.unit.area.m2", symbol: "m²", toBase: 1 },
      { id: "ha", labelKey: "dev.unit.area.ha", symbol: "ha", toBase: 10000 },
      { id: "km2", labelKey: "dev.unit.area.km2", symbol: "km²", toBase: 1_000_000 },
      { id: "ft2", labelKey: "dev.unit.area.ft2", symbol: "ft²", toBase: 0.09290304 },
      { id: "acre", labelKey: "dev.unit.area.acre", symbol: "acre", toBase: 4046.8564224 },
    ],
  },
  {
    id: "volume",
    labelKey: "dev.unitCategory.volume",
    units: [
      { id: "ml", labelKey: "dev.unit.volume.ml", symbol: "mL", toBase: 0.001 },
      { id: "l", labelKey: "dev.unit.volume.l", symbol: "L", toBase: 1 },
      { id: "m3", labelKey: "dev.unit.volume.m3", symbol: "m³", toBase: 1000 },
      { id: "gal-us", labelKey: "dev.unit.volume.gal-us", symbol: "gal", toBase: 3.785411784 },
      { id: "floz-us", labelKey: "dev.unit.volume.floz-us", symbol: "fl oz", toBase: 0.0295735295625 },
      { id: "cup-us", labelKey: "dev.unit.volume.cup-us", symbol: "cup", toBase: 0.2365882365 },
    ],
  },
  {
    id: "speed",
    labelKey: "dev.unitCategory.speed",
    units: [
      { id: "ms", labelKey: "dev.unit.speed.ms", symbol: "m/s", toBase: 1 },
      { id: "kmh", labelKey: "dev.unit.speed.kmh", symbol: "km/h", toBase: 1000 / 3600 },
      { id: "mph", labelKey: "dev.unit.speed.mph", symbol: "mph", toBase: 1609.344 / 3600 },
      { id: "kn", labelKey: "dev.unit.speed.kn", symbol: "kn", toBase: 1852 / 3600 },
    ],
  },
  {
    id: "time",
    labelKey: "dev.unitCategory.time",
    units: [
      { id: "ms", labelKey: "dev.unit.time.ms", symbol: "ms", toBase: 0.001 },
      { id: "s", labelKey: "dev.unit.time.s", symbol: "s", toBase: 1 },
      { id: "min", labelKey: "dev.unit.time.min", symbol: "min", toBase: 60 },
      { id: "h", labelKey: "dev.unit.time.h", symbol: "h", toBase: 3600 },
      { id: "d", labelKey: "dev.unit.time.d", symbol: "d", toBase: 86400 },
      { id: "wk", labelKey: "dev.unit.time.wk", symbol: "wk", toBase: 604800 },
    ],
  },
  {
    id: "data",
    labelKey: "dev.unitCategory.data",
    units: [
      { id: "b", labelKey: "dev.unit.data.b", symbol: "B", toBase: 1 },
      { id: "kb", labelKey: "dev.unit.data.kb", symbol: "KB", toBase: 1000 },
      { id: "mb", labelKey: "dev.unit.data.mb", symbol: "MB", toBase: 1000 ** 2 },
      { id: "gb", labelKey: "dev.unit.data.gb", symbol: "GB", toBase: 1000 ** 3 },
      { id: "tb", labelKey: "dev.unit.data.tb", symbol: "TB", toBase: 1000 ** 4 },
      { id: "kib", labelKey: "dev.unit.data.kib", symbol: "KiB", toBase: 1024 },
      { id: "mib", labelKey: "dev.unit.data.mib", symbol: "MiB", toBase: 1024 ** 2 },
      { id: "gib", labelKey: "dev.unit.data.gib", symbol: "GiB", toBase: 1024 ** 3 },
      { id: "tib", labelKey: "dev.unit.data.tib", symbol: "TiB", toBase: 1024 ** 4 },
    ],
  },
];

function toCelsius(value: number, fromId: string): number {
  switch (fromId) {
    case "f":
      return ((value - 32) * 5) / 9;
    case "k":
      return value - 273.15;
    default:
      return value;
  }
}

function fromCelsius(celsius: number, toId: string): number {
  switch (toId) {
    case "f":
      return (celsius * 9) / 5 + 32;
    case "k":
      return celsius + 273.15;
    default:
      return celsius;
  }
}

export function convertUnit(
  categoryId: string,
  value: number,
  fromId: string,
  toId: string,
): number {
  if (!Number.isFinite(value)) return NaN;
  if (categoryId === "temperature") {
    return fromCelsius(toCelsius(value, fromId), toId);
  }
  const category = unitCategories.find((c) => c.id === categoryId);
  const from = category?.units.find((u) => u.id === fromId);
  const to = category?.units.find((u) => u.id === toId);
  if (!from || !to) return NaN;
  return (value * from.toBase) / to.toBase;
}

/** Human-friendly number: up to 10 significant digits, no trailing zeros. */
export function formatNumber(value: number, language: Language = "en"): string {
  if (!Number.isFinite(value)) return "—";
  if (value === 0) return "0";
  const abs = Math.abs(value);
  if (abs >= 1e15 || abs < 1e-9) return value.toExponential(6);
  const rounded = Number(value.toPrecision(10));
  return new Intl.NumberFormat(language, { maximumFractionDigits: 10 }).format(rounded);
}
