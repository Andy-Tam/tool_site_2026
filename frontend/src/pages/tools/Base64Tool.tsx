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
import { useTranslation } from "../../i18n/useTranslation";
import { LocalizedError, localizeError } from "../../i18n/errors";
import FileDropzone from "../../components/FileDropzone";
import ToolPageShell from "../../components/ToolPageShell";
import { downloadBlob, downloadBytes, formatBytes } from "../../utils/download";
import {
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
  const { t } = useTranslation();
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
      {copied ? t("common.copied") : label}
    </Button>
  );
}

function TextMode() {
  const { t, language } = useTranslation();
  const fmt = new Intl.NumberFormat(language);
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
        error: err instanceof LocalizedError ? localizeError(err, t) : t("dev.convertFailed"),
      };
    }
  }, [input, direction, urlSafe, t]);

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
          aria-label={t("dev.encodeDecodeAria")}
        >
          <Tab value="encode" label={t("dev.encodeTab")} />
          <Tab value="decode" label={t("dev.decodeTab")} />
        </Tabs>
        <FormControlLabel
          control={<Switch checked={urlSafe} onChange={(e) => setUrlSafe(e.target.checked)} />}
          label={t("dev.base64.urlSafeLabel")}
        />
      </Box>

      <TextField
        label={direction === "encode" ? t("dev.base64.inputText") : t("dev.base64.inputBase64")}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        multiline
        minRows={6}
        fullWidth
        autoFocus
        helperText={t("dev.characters", { count: fmt.format([...input].length) })}
        slotProps={{ input: { sx: { fontFamily: "monospace", fontSize: "0.875rem" } } }}
      />

      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
        <Button variant="outlined" onClick={swap} disabled={input === ""}>
          {t("dev.swapDirection")}
        </Button>
        <Button variant="outlined" onClick={() => setInput("")} disabled={input === ""}>
          {t("common.clear")}
        </Button>
        <CopyButton text={output} label={t("dev.copyResult")} />
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      <TextField
        label={direction === "encode" ? t("dev.base64.result") : t("dev.decodedResult")}
        value={output}
        multiline
        minRows={6}
        fullWidth
        helperText={t("dev.characters", { count: fmt.format([...output].length) })}
        slotProps={{
          input: { readOnly: true, sx: { fontFamily: "monospace", fontSize: "0.875rem" } },
        }}
      />
    </Box>
  );
}

function FileMode() {
  const { t, language } = useTranslation();
  const fmt = new Intl.NumberFormat(language);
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
      setFileError(t("common.invalidFile"));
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
        setDecodeError(t("dev.base64.pasteFirst"));
        return;
      }
      const mime = extracted.mimeType ?? mimeType;
      downloadBytes(bytes, filename.trim() || "decoded.bin", mime);
      setDecodedSize(bytes.length);
    } catch (err) {
      setDecodeError(
        err instanceof LocalizedError ? localizeError(err, t) : t("dev.base64.decodeFailed"),
      );
    }
  };

  return (
    <Box sx={{ display: "grid", gap: 4 }}>
      <Box sx={{ display: "grid", gap: 2 }}>
        <Typography variant="h6" component="h2">
          {t("dev.base64.fileToBase64")}
        </Typography>
        <FileDropzone
          files={files}
          onChange={handleFiles}
          accept="*/*"
          hint={t("dev.base64.fileHint")}
        />
        {fileError && <Alert severity="error">{fileError}</Alert>}
        {file && fileBase64 !== "" && (
          <>
            <Typography variant="body2" color="text.secondary">
              {t("dev.base64.fileSummary", {
                name: file.name,
                size: formatBytes(file.size),
                count: fmt.format(fileBase64.length),
              })}
            </Typography>
            <FormControlLabel
              control={<Switch checked={asDataUri} onChange={(e) => setAsDataUri(e.target.checked)} />}
              label={t("dev.base64.showDataUri")}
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
              <CopyButton text={shownBase64} label={t("dev.base64.copyBase64")} />
              <Button
                variant="outlined"
                onClick={() =>
                  downloadBlob(new Blob([shownBase64], { type: "text/plain" }), `${file.name}.base64.txt`)
                }
              >
                {t("dev.base64.downloadTxt")}
              </Button>
            </Box>
          </>
        )}
      </Box>

      <Box sx={{ display: "grid", gap: 2 }}>
        <Typography variant="h6" component="h2">
          {t("dev.base64.base64ToFile")}
        </Typography>
        <TextField
          label={t("dev.base64.pasteBase64")}
          value={decodeInput}
          onChange={(e) => setDecodeInput(e.target.value)}
          multiline
          minRows={4}
          fullWidth
          slotProps={{ input: { sx: { fontFamily: "monospace", fontSize: "0.8rem" } } }}
        />
        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
          <TextField
            label={t("dev.base64.downloadFilename")}
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            sx={{ flex: 1, minWidth: 200 }}
          />
          <TextField
            label={t("dev.base64.mimeType")}
            value={mimeType}
            onChange={(e) => setMimeType(e.target.value)}
            helperText={t("dev.base64.mimeHint")}
            sx={{ flex: 1, minWidth: 200 }}
          />
        </Box>
        {decodeError && <Alert severity="error">{decodeError}</Alert>}
        {decodedSize !== null && (
          <Alert severity="success" variant="outlined">
            {t("dev.base64.decodedDownloaded", { size: formatBytes(decodedSize) })}
          </Alert>
        )}
        <Box>
          <Button
            variant="contained"
            disableElevation
            onClick={decodeToFile}
            disabled={decodeInput.trim() === ""}
          >
            {t("dev.base64.decodeAndDownload")}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

export default function Base64Tool() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<Mode>("text");
  return (
    <ToolPageShell toolId="base64">
      <Tabs
        value={mode}
        onChange={(_, v: Mode) => setMode(v)}
        aria-label={t("dev.base64.modeAria")}
        sx={{ mb: 3 }}
      >
        <Tab value="text" label={t("dev.base64.tabText")} />
        <Tab value="file" label={t("dev.base64.tabFile")} />
      </Tabs>
      {mode === "text" ? <TextMode /> : <FileMode />}
    </ToolPageShell>
  );
}
