import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  FormControlLabel,
  Switch,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { locale } from "../../config/locale";
import FileDropzone from "../../components/FileDropzone";
import ToolPageShell from "../../components/ToolPageShell";
import { downloadBlob, downloadBytes, formatBytes } from "../../utils/download";
import {
  Base64Error,
  base64ToBytes,
  base64ToText,
  bytesToBase64,
  extractBase64,
  textToBase64,
  toDataUri,
} from "../../utils/base64";

type Mode = "text" | "file";
type Direction = "encode" | "decode";

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="outlined"
      disabled={text === ""}
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? locale.common.copied : label}
    </Button>
  );
}

function TextMode() {
  const [direction, setDirection] = useState<Direction>("encode");
  const [urlSafe, setUrlSafe] = useState(false);
  const [input, setInput] = useState("");

  const { output, error } = useMemo(() => {
    if (input === "") return { output: "", error: null as string | null };
    try {
      return {
        output:
          direction === "encode"
            ? textToBase64(input, urlSafe)
            : base64ToText(extractBase64(input).base64),
        error: null,
      };
    } catch (err) {
      return {
        output: "",
        error: err instanceof Base64Error ? err.message : "轉換失敗。",
      };
    }
  }, [input, direction, urlSafe]);

  const swap = () => {
    setDirection(direction === "encode" ? "decode" : "encode");
    if (output !== "") setInput(output);
  };

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center" }}>
        <Tabs
          value={direction}
          onChange={(_, v: Direction) => setDirection(v)}
          aria-label="編碼或解碼"
        >
          <Tab value="encode" label="編碼 Encode" />
          <Tab value="decode" label="解碼 Decode" />
        </Tabs>
        <FormControlLabel
          control={<Switch checked={urlSafe} onChange={(e) => setUrlSafe(e.target.checked)} />}
          label="URL-safe（- _ 代替 + /，無 padding）"
        />
      </Box>

      <TextField
        label={direction === "encode" ? "輸入文字（支援中文 UTF-8）" : "輸入 Base64"}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        multiline
        minRows={6}
        fullWidth
        autoFocus
        helperText={`${[...input].length.toLocaleString()} 字元`}
        slotProps={{ input: { sx: { fontFamily: "monospace", fontSize: "0.875rem" } } }}
      />

      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
        <Button variant="outlined" onClick={swap} disabled={input === ""}>
          ⇅ 交換方向
        </Button>
        <Button variant="outlined" onClick={() => setInput("")} disabled={input === ""}>
          {locale.common.clear}
        </Button>
        <CopyButton text={output} label={`${locale.common.copy}結果`} />
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      <TextField
        label={direction === "encode" ? "Base64 結果" : "解碼結果"}
        value={output}
        multiline
        minRows={6}
        fullWidth
        helperText={`${[...output].length.toLocaleString()} 字元`}
        slotProps={{
          input: { readOnly: true, sx: { fontFamily: "monospace", fontSize: "0.875rem" } },
        }}
      />
    </Box>
  );
}

function FileMode() {
  const [files, setFiles] = useState<File[]>([]);
  const [fileBase64, setFileBase64] = useState("");
  const [fileError, setFileError] = useState<string | null>(null);
  const [asDataUri, setAsDataUri] = useState(false);

  const [decodeInput, setDecodeInput] = useState("");
  const [filename, setFilename] = useState("decoded.bin");
  const [mimeType, setMimeType] = useState("application/octet-stream");
  const [decodeError, setDecodeError] = useState<string | null>(null);
  const [decodedSize, setDecodedSize] = useState<number | null>(null);

  const file = files[0];

  const handleFiles = async (next: File[]) => {
    setFiles(next);
    setFileBase64("");
    setFileError(null);
    const chosen = next[0];
    if (!chosen) return;
    try {
      const bytes = new Uint8Array(await chosen.arrayBuffer());
      setFileBase64(bytesToBase64(bytes));
    } catch {
      setFileError(locale.common.invalidFile);
    }
  };

  const shownBase64 =
    file && fileBase64 !== ""
      ? asDataUri
        ? toDataUri(fileBase64, file.type)
        : fileBase64
      : "";

  const decodeToFile = () => {
    setDecodeError(null);
    setDecodedSize(null);
    try {
      const extracted = extractBase64(decodeInput);
      const bytes = base64ToBytes(extracted.base64);
      if (bytes.length === 0) {
        setDecodeError("請先貼上 Base64 內容。");
        return;
      }
      const mime = extracted.mimeType ?? mimeType;
      downloadBytes(bytes, filename.trim() || "decoded.bin", mime);
      setDecodedSize(bytes.length);
    } catch (err) {
      setDecodeError(err instanceof Base64Error ? err.message : "解碼失敗。");
    }
  };

  return (
    <Box sx={{ display: "grid", gap: 4 }}>
      <Box sx={{ display: "grid", gap: 2 }}>
        <Typography variant="h6" component="h2">
          檔案 → Base64
        </Typography>
        <FileDropzone
          files={files}
          onChange={handleFiles}
          accept="*/*"
          hint="任何檔案都可以；較大嘅檔案 Base64 會長約 33%"
        />
        {fileError && <Alert severity="error">{fileError}</Alert>}
        {file && fileBase64 !== "" && (
          <>
            <Typography variant="body2" color="text.secondary">
              {file.name}（{formatBytes(file.size)}）→ Base64 {fileBase64.length.toLocaleString()} 字元
            </Typography>
            <FormControlLabel
              control={<Switch checked={asDataUri} onChange={(e) => setAsDataUri(e.target.checked)} />}
              label="顯示為 data URI"
            />
            <TextField
              label="Base64"
              value={shownBase64}
              multiline
              minRows={4}
              maxRows={8}
              fullWidth
              slotProps={{
                input: { readOnly: true, sx: { fontFamily: "monospace", fontSize: "0.8rem" } },
              }}
            />
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
              <CopyButton text={shownBase64} label={`${locale.common.copy} Base64`} />
              <Button
                variant="outlined"
                onClick={() =>
                  downloadBlob(new Blob([shownBase64], { type: "text/plain" }), `${file.name}.base64.txt`)
                }
              >
                下載 .txt
              </Button>
            </Box>
          </>
        )}
      </Box>

      <Box sx={{ display: "grid", gap: 2 }}>
        <Typography variant="h6" component="h2">
          Base64 → 檔案
        </Typography>
        <TextField
          label="貼上 Base64（或完整 data URI）"
          value={decodeInput}
          onChange={(e) => setDecodeInput(e.target.value)}
          multiline
          minRows={4}
          fullWidth
          slotProps={{ input: { sx: { fontFamily: "monospace", fontSize: "0.8rem" } } }}
        />
        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
          <TextField
            label="下載檔案名"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            sx={{ flex: 1, minWidth: 200 }}
          />
          <TextField
            label="MIME 類型"
            value={mimeType}
            onChange={(e) => setMimeType(e.target.value)}
            helperText="如果貼上 data URI 會自動使用入面嘅類型"
            sx={{ flex: 1, minWidth: 200 }}
          />
        </Box>
        {decodeError && <Alert severity="error">{decodeError}</Alert>}
        {decodedSize !== null && (
          <Alert severity="success" variant="outlined">
            已解碼並下載（{formatBytes(decodedSize)}）。
          </Alert>
        )}
        <Box>
          <Button
            variant="contained"
            disableElevation
            onClick={decodeToFile}
            disabled={decodeInput.trim() === ""}
          >
            解碼並下載檔案
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

export default function Base64Tool() {
  const [mode, setMode] = useState<Mode>("text");
  return (
    <ToolPageShell toolId="base64">
      <Tabs
        value={mode}
        onChange={(_, v: Mode) => setMode(v)}
        aria-label="文字或檔案模式"
        sx={{ mb: 3 }}
      >
        <Tab value="text" label="文字" />
        <Tab value="file" label="檔案" />
      </Tabs>
      {mode === "text" ? <TextMode /> : <FileMode />}
    </ToolPageShell>
  );
}
