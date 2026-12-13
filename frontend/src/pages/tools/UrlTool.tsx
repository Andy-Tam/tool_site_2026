import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useTranslation } from "../../i18n/useTranslation";
import { LocalizedError, localizeError } from "../../i18n/errors";
import ToolPageShell from "../../components/ToolPageShell";
import {
  decodeUrl,
  encodeUrl,
  parseUrlBreakdown,
  type UrlEncodeMode,
} from "../../utils/url-codec";

type Direction = "encode" | "decode";

export default function UrlTool() {
  const { t, language } = useTranslation();
  const fmt = new Intl.NumberFormat(language);
  const [direction, setDirection] = useState<Direction>("encode");
  const [mode, setMode] = useState<UrlEncodeMode>("component");
  const [input, setInput] = useState(() => t("dev.url.sampleInput"));
  const [copied, setCopied] = useState(false);

  const { output, error } = useMemo(() => {
    if (input === "") return { output: "", error: null as string | null };
    try {
      return {
        output: direction === "encode" ? encodeUrl(input, mode) : decodeUrl(input, mode),
        error: null,
      };
    } catch (err) {
      return {
        output: "",
        error: err instanceof LocalizedError ? localizeError(err, t) : t("dev.convertFailed"),
      };
    }
  }, [input, direction, mode, t]);

  // Breakdown of whichever side looks like a decoded URL.
  const breakdown = useMemo(
    () => parseUrlBreakdown(direction === "encode" ? input : output),
    [direction, input, output],
  );

  const swap = () => {
    setDirection(direction === "encode" ? "decode" : "encode");
    if (output !== "") setInput(output);
  };

  const copyOutput = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const breakdownRows = breakdown
    ? [
        { label: "Protocol", value: breakdown.protocol },
        { label: "Host", value: breakdown.host },
        ...(breakdown.port ? [{ label: "Port", value: breakdown.port }] : []),
        { label: "Path", value: breakdown.pathname },
        ...(breakdown.hash ? [{ label: "Hash", value: breakdown.hash }] : []),
        { label: "Origin", value: breakdown.origin },
      ]
    : [];

  return (
    <ToolPageShell toolId="url-encode">
      <Box sx={{ display: "grid", gap: 2 }}>
        <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap", alignItems: "center" }}>
          <Tabs
            value={direction}
            onChange={(_, v: Direction) => setDirection(v)}
            aria-label={t("dev.encodeDecodeAria")}
          >
            <Tab value="encode" label={t("dev.encodeTab")} />
            <Tab value="decode" label={t("dev.decodeTab")} />
          </Tabs>
          <FormControl>
            <RadioGroup
              row
              value={mode}
              onChange={(e) => setMode(e.target.value as UrlEncodeMode)}
              aria-label={t("dev.url.modeAria")}
            >
              <FormControlLabel
                value="component"
                control={<Radio size="small" />}
                label={t("dev.url.modeComponent")}
              />
              <FormControlLabel
                value="uri"
                control={<Radio size="small" />}
                label={t("dev.url.modeUri")}
              />
            </RadioGroup>
          </FormControl>
        </Box>

        <TextField
          label={direction === "encode" ? t("dev.url.inputEncode") : t("dev.url.inputDecode")}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          multiline
          minRows={4}
          fullWidth
          autoFocus
          slotProps={{ input: { sx: { fontFamily: "monospace", fontSize: "0.875rem" } } }}
        />

        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
          <Button variant="outlined" onClick={swap} disabled={input === ""}>
            {t("dev.swapDirection")}
          </Button>
          <Button variant="outlined" onClick={() => setInput("")} disabled={input === ""}>
            {t("common.clear")}
          </Button>
          <Button variant="outlined" onClick={copyOutput} disabled={output === ""}>
            {copied ? t("common.copied") : t("dev.copyResult")}
          </Button>
        </Box>

        {error && <Alert severity="error">{error}</Alert>}

        <TextField
          label={direction === "encode" ? t("dev.url.encodedResult") : t("dev.decodedResult")}
          value={output}
          multiline
          minRows={4}
          fullWidth
          slotProps={{
            input: { readOnly: true, sx: { fontFamily: "monospace", fontSize: "0.875rem" } },
          }}
        />

        {breakdown && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" component="h2" sx={{ mb: 1.5 }}>
              {t("dev.url.breakdown")}
            </Typography>
            <Table size="small" aria-label={t("dev.url.breakdown")}>
              <TableBody>
                {breakdownRows.map((row) => (
                  <TableRow key={row.label}>
                    <TableCell sx={{ fontWeight: 600, width: 140 }}>{row.label}</TableCell>
                    <TableCell sx={{ fontFamily: "monospace", wordBreak: "break-all" }}>
                      {row.value}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {breakdown.queryParams.length > 0 && (
              <>
                <Typography variant="subtitle1" component="h3" sx={{ mt: 3, mb: 1 }}>
                  {t("dev.url.queryParams", {
                    count: fmt.format(breakdown.queryParams.length),
                  })}
                </Typography>
                <Table size="small" aria-label={t("dev.url.queryParamsAria")}>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Key</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{t("dev.url.valueDecoded")}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {breakdown.queryParams.map((param, i) => (
                      <TableRow key={`${param.key}-${i}`}>
                        <TableCell sx={{ fontFamily: "monospace" }}>{param.key}</TableCell>
                        <TableCell sx={{ fontFamily: "monospace", wordBreak: "break-all" }}>
                          {param.value}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </>
            )}
          </Box>
        )}
      </Box>
    </ToolPageShell>
  );
}
