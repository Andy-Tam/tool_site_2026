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
import { locale } from "../../config/locale";
import ToolPageShell from "../../components/ToolPageShell";
import {
  UrlCodecError,
  decodeUrl,
  encodeUrl,
  parseUrlBreakdown,
  type UrlEncodeMode,
} from "../../utils/url-codec";

type Direction = "encode" | "decode";

export default function UrlTool() {
  const [direction, setDirection] = useState<Direction>("encode");
  const [mode, setMode] = useState<UrlEncodeMode>("component");
  const [input, setInput] = useState(
    "https://example.com/搜尋?q=你好 world&category=工具",
  );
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
        error: err instanceof UrlCodecError ? err.message : "轉換失敗。",
      };
    }
  }, [input, direction, mode]);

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
            aria-label="編碼或解碼"
          >
            <Tab value="encode" label="編碼 Encode" />
            <Tab value="decode" label="解碼 Decode" />
          </Tabs>
          <FormControl>
            <RadioGroup
              row
              value={mode}
              onChange={(e) => setMode(e.target.value as UrlEncodeMode)}
              aria-label="編碼模式"
            >
              <FormControlLabel
                value="component"
                control={<Radio size="small" />}
                label="encodeURIComponent（全部編碼）"
              />
              <FormControlLabel
                value="uri"
                control={<Radio size="small" />}
                label="encodeURI（保留網址結構）"
              />
            </RadioGroup>
          </FormControl>
        </Box>

        <TextField
          label={direction === "encode" ? "輸入文字或網址" : "輸入已編碼嘅文字或網址"}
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
            ⇅ 交換方向
          </Button>
          <Button variant="outlined" onClick={() => setInput("")} disabled={input === ""}>
            {locale.common.clear}
          </Button>
          <Button variant="outlined" onClick={copyOutput} disabled={output === ""}>
            {copied ? locale.common.copied : `${locale.common.copy}結果`}
          </Button>
        </Box>

        {error && <Alert severity="error">{error}</Alert>}

        <TextField
          label={direction === "encode" ? "編碼結果" : "解碼結果"}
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
              網址拆解
            </Typography>
            <Table size="small" aria-label="網址拆解">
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
                  Query 參數（{breakdown.queryParams.length}）
                </Typography>
                <Table size="small" aria-label="Query 參數">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Key</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Value（已解碼）</TableCell>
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
