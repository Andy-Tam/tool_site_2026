export interface UnitDef {
  id: string;
  label: string;
  symbol: string;
  /** Multiply a value in this unit by `toBase` to get the category base unit. Unused for temperature. */
  toBase: number;
}

export interface UnitCategory {
  id: string;
  label: string;
  units: UnitDef[];
}

export const unitCategories: UnitCategory[] = [
  {
    id: "length",
    label: "長度",
    units: [
      { id: "mm", label: "毫米", symbol: "mm", toBase: 0.001 },
      { id: "cm", label: "厘米", symbol: "cm", toBase: 0.01 },
      { id: "m", label: "米", symbol: "m", toBase: 1 },
      { id: "km", label: "公里", symbol: "km", toBase: 1000 },
      { id: "in", label: "英寸", symbol: "in", toBase: 0.0254 },
      { id: "ft", label: "英尺", symbol: "ft", toBase: 0.3048 },
      { id: "yd", label: "碼", symbol: "yd", toBase: 0.9144 },
      { id: "mi", label: "英里", symbol: "mi", toBase: 1609.344 },
      { id: "nmi", label: "海里", symbol: "nmi", toBase: 1852 },
    ],
  },
  {
    id: "weight",
    label: "重量",
    units: [
      { id: "mg", label: "毫克", symbol: "mg", toBase: 0.000001 },
      { id: "g", label: "克", symbol: "g", toBase: 0.001 },
      { id: "kg", label: "公斤", symbol: "kg", toBase: 1 },
      { id: "t", label: "公噸", symbol: "t", toBase: 1000 },
      { id: "oz", label: "安士", symbol: "oz", toBase: 0.028349523125 },
      { id: "lb", label: "磅", symbol: "lb", toBase: 0.45359237 },
      { id: "catty", label: "斤（港斤）", symbol: "斤", toBase: 0.6048 },
    ],
  },
  {
    id: "temperature",
    label: "溫度",
    units: [
      { id: "c", label: "攝氏", symbol: "°C", toBase: 1 },
      { id: "f", label: "華氏", symbol: "°F", toBase: 1 },
      { id: "k", label: "開爾文", symbol: "K", toBase: 1 },
    ],
  },
  {
    id: "area",
    label: "面積",
    units: [
      { id: "cm2", label: "平方厘米", symbol: "cm²", toBase: 0.0001 },
      { id: "m2", label: "平方米", symbol: "m²", toBase: 1 },
      { id: "ha", label: "公頃", symbol: "ha", toBase: 10000 },
      { id: "km2", label: "平方公里", symbol: "km²", toBase: 1_000_000 },
      { id: "ft2", label: "平方英尺", symbol: "ft²", toBase: 0.09290304 },
      { id: "acre", label: "英畝", symbol: "acre", toBase: 4046.8564224 },
    ],
  },
  {
    id: "volume",
    label: "體積",
    units: [
      { id: "ml", label: "毫升", symbol: "mL", toBase: 0.001 },
      { id: "l", label: "升", symbol: "L", toBase: 1 },
      { id: "m3", label: "立方米", symbol: "m³", toBase: 1000 },
      { id: "gal-us", label: "加侖（美）", symbol: "gal", toBase: 3.785411784 },
      { id: "floz-us", label: "液量安士（美）", symbol: "fl oz", toBase: 0.0295735295625 },
      { id: "cup-us", label: "杯（美）", symbol: "cup", toBase: 0.2365882365 },
    ],
  },
  {
    id: "speed",
    label: "速度",
    units: [
      { id: "ms", label: "米／秒", symbol: "m/s", toBase: 1 },
      { id: "kmh", label: "公里／小時", symbol: "km/h", toBase: 1000 / 3600 },
      { id: "mph", label: "英里／小時", symbol: "mph", toBase: 1609.344 / 3600 },
      { id: "kn", label: "節（海里／小時）", symbol: "kn", toBase: 1852 / 3600 },
    ],
  },
  {
    id: "time",
    label: "時間",
    units: [
      { id: "ms", label: "毫秒", symbol: "ms", toBase: 0.001 },
      { id: "s", label: "秒", symbol: "s", toBase: 1 },
      { id: "min", label: "分鐘", symbol: "min", toBase: 60 },
      { id: "h", label: "小時", symbol: "h", toBase: 3600 },
      { id: "d", label: "日", symbol: "d", toBase: 86400 },
      { id: "wk", label: "星期", symbol: "wk", toBase: 604800 },
    ],
  },
  {
    id: "data",
    label: "數據容量",
    units: [
      { id: "b", label: "位元組", symbol: "B", toBase: 1 },
      { id: "kb", label: "KB（1000）", symbol: "KB", toBase: 1000 },
      { id: "mb", label: "MB（1000²）", symbol: "MB", toBase: 1000 ** 2 },
      { id: "gb", label: "GB（1000³）", symbol: "GB", toBase: 1000 ** 3 },
      { id: "tb", label: "TB（1000⁴）", symbol: "TB", toBase: 1000 ** 4 },
      { id: "kib", label: "KiB（1024）", symbol: "KiB", toBase: 1024 },
      { id: "mib", label: "MiB（1024²）", symbol: "MiB", toBase: 1024 ** 2 },
      { id: "gib", label: "GiB（1024³）", symbol: "GiB", toBase: 1024 ** 3 },
      { id: "tib", label: "TiB（1024⁴）", symbol: "TiB", toBase: 1024 ** 4 },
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
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "—";
  if (value === 0) return "0";
  const abs = Math.abs(value);
  if (abs >= 1e15 || abs < 1e-9) return value.toExponential(6);
  const rounded = Number(value.toPrecision(10));
  return rounded.toLocaleString("en-US", { maximumFractionDigits: 10 });
}
