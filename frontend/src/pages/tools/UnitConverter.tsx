import { useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useTranslation } from "../../i18n/useTranslation";
import { convertUnit, formatNumber, unitCategories } from "../../utils/units";
import ToolPageShell from "../../components/ToolPageShell";

export default function UnitConverter() {
  const { t, language } = useTranslation();
  const [categoryId, setCategoryId] = useState("length");
  const category = unitCategories.find((c) => c.id === categoryId) ?? unitCategories[0];
  const [fromId, setFromId] = useState(category.units[2]?.id ?? category.units[0].id);
  const [toId, setToId] = useState(category.units[0].id);
  const [input, setInput] = useState("1");
  const [copied, setCopied] = useState(false);

  const value = Number(input);
  const result = useMemo(
    () => (input.trim() === "" ? NaN : convertUnit(categoryId, value, fromId, toId)),
    [categoryId, value, fromId, toId, input],
  );
  const fromUnit = category.units.find((u) => u.id === fromId);
  const toUnit = category.units.find((u) => u.id === toId);

  const selectCategory = (id: string) => {
    const next = unitCategories.find((c) => c.id === id) ?? unitCategories[0];
    setCategoryId(id);
    setFromId(next.units[0].id);
    setToId(next.units[1]?.id ?? next.units[0].id);
  };

  const swap = () => {
    setFromId(toId);
    setToId(fromId);
    if (Number.isFinite(result)) setInput(String(Number(result.toPrecision(10))));
  };

  const copyResult = async () => {
    if (!Number.isFinite(result)) return;
    await navigator.clipboard.writeText(formatNumber(result, language).replace(/,/g, ""));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const unitSelect = (
    label: string,
    unitId: string,
    onChange: (id: string) => void,
  ) => (
    <FormControl fullWidth>
      <InputLabel>{label}</InputLabel>
      <Select label={label} value={unitId} onChange={(e) => onChange(e.target.value)}>
        {category.units.map((unit) => (
          <MenuItem key={unit.id} value={unit.id}>
            {t("dev.unit.option", { label: t(unit.labelKey), symbol: unit.symbol })}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );

  return (
    <ToolPageShell toolId="unit-converter">
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 3 }}>
        {unitCategories.map((c) => (
          <Chip
            key={c.id}
            label={t(c.labelKey)}
            clickable
            color={categoryId === c.id ? "primary" : "default"}
            variant={categoryId === c.id ? "filled" : "outlined"}
            onClick={() => selectCategory(c.id)}
            aria-pressed={categoryId === c.id}
          />
        ))}
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr auto 1fr" },
          gap: 2,
          alignItems: "center",
        }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField
            label={t("dev.unit.value")}
            type="number"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            fullWidth
            slotProps={{ htmlInput: { inputMode: "decimal" } }}
          />
          {unitSelect(t("dev.unit.from"), fromId, setFromId)}
        </Box>
        <Button
          variant="outlined"
          onClick={swap}
          aria-label={t("dev.unit.swap")}
          sx={{ justifySelf: "center", minWidth: 48, px: 1.5 }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 7h13" />
            <path d="M13 3l4 4-4 4" />
            <path d="M20 17H7" />
            <path d="M11 13l-4 4 4 4" />
          </svg>
        </Button>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField
            label={t("dev.unit.result")}
            value={Number.isFinite(result) ? formatNumber(result, language) : ""}
            fullWidth
            slotProps={{ input: { readOnly: true } }}
          />
          {unitSelect(t("dev.unit.to"), toId, setToId)}
        </Box>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mt: 3, flexWrap: "wrap" }}>
        <Typography variant="body1" sx={{ fontWeight: 600 }}>
          {Number.isFinite(result) && fromUnit && toUnit
            ? `${formatNumber(value, language)} ${fromUnit.symbol} = ${formatNumber(result, language)} ${toUnit.symbol}`
            : t("dev.unit.enterValue")}
        </Typography>
        <Button variant="outlined" size="small" onClick={copyResult} disabled={!Number.isFinite(result)}>
          {copied ? t("common.copied") : t("dev.copyResult")}
        </Button>
      </Box>

      <Typography variant="h6" component="h2" sx={{ mt: 5, mb: 2 }}>
        {t("dev.unit.allUnits", { category: t(category.labelKey) })}
      </Typography>
      <Table
        size="small"
        aria-label={t("dev.unit.tableLabel", { category: t(category.labelKey) })}
      >
        <TableHead>
          <TableRow>
            <TableCell>{t("dev.unit.unit")}</TableCell>
            <TableCell align="right">
              {t("dev.unit.equals", {
                value: Number.isFinite(value) ? formatNumber(value, language) : "1",
                symbol: fromUnit?.symbol ?? "",
              })}
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {category.units.map((unit) => (
            <TableRow key={unit.id} selected={unit.id === toId}>
              <TableCell>
                {t("dev.unit.option", { label: t(unit.labelKey), symbol: unit.symbol })}
              </TableCell>
              <TableCell align="right">
                {formatNumber(
                  convertUnit(categoryId, Number.isFinite(value) ? value : 1, fromId, unit.id),
                  language,
                )}{" "}
                {unit.symbol}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ToolPageShell>
  );
}
