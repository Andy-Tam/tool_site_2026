import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  Typography,
} from "@mui/material";
import { PDFDocument } from "pdf-lib";
import { baseName, downloadBlob, formatBytes } from "../../../utils/download";
import {
  canvasToBlob,
  loadPdfDocument,
  loadPdfJsDocument,
  renderPageToCanvas,
} from "../../../utils/pdf";
import FileDropzone from "../../../components/FileDropzone";
import ToolPageShell from "../../../components/ToolPageShell";
import { useToolTask } from "../../../hooks/useToolTask";
import { useTranslation } from "../../../i18n/useTranslation";
import { LocalizedError } from "../../../i18n/errors";

type CompressMode = "lossless" | "light" | "balanced" | "strong";

const IMAGE_PRESETS: Record<
  Exclude<CompressMode, "lossless">,
  { scale: number; quality: number }
> = {
  light: { scale: 2, quality: 0.85 },
  balanced: { scale: 1.5, quality: 0.75 },
  strong: { scale: 1, quality: 0.6 },
};

const MODE_LABEL_KEYS = {
  lossless: "pdf.compress.mode.lossless",
  light: "pdf.compress.mode.light",
  balanced: "pdf.compress.mode.balanced",
  strong: "pdf.compress.mode.strong",
} as const;

interface Result {
  blob: Blob;
  filename: string;
  originalSize: number;
}

export default function CompressPdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [mode, setMode] = useState<CompressMode>("lossless");
  const [result, setResult] = useState<Result | null>(null);
  const { t } = useTranslation();
  const { busy, error, status, run } = useToolTask();

  const compress = () =>
    run(async (setStatus) => {
      const file = files[0];
      if (!file) throw new LocalizedError("pdf.error.chooseOne");
      setResult(null);
      let bytes: Uint8Array;
      if (mode === "lossless") {
        const doc = await loadPdfDocument(file);
        bytes = await doc.save({ useObjectStreams: true });
      } else {
        const preset = IMAGE_PRESETS[mode];
        const pdf = await loadPdfJsDocument(file);
        const out = await PDFDocument.create();
        for (let i = 1; i <= pdf.numPages; i += 1) {
          setStatus(t("pdf.compress.status", { current: i, total: pdf.numPages }));
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: 1 });
          page.cleanup();
          const canvas = await renderPageToCanvas(pdf, i, preset.scale);
          const jpeg = await canvasToBlob(canvas, "image/jpeg", preset.quality);
          const image = await out.embedJpg(await jpeg.arrayBuffer());
          const newPage = out.addPage([viewport.width, viewport.height]);
          newPage.drawImage(image, {
            x: 0,
            y: 0,
            width: viewport.width,
            height: viewport.height,
          });
        }
        bytes = await out.save({ useObjectStreams: true });
      }
      const buffer = new ArrayBuffer(bytes.byteLength);
      new Uint8Array(buffer).set(bytes);
      setResult({
        blob: new Blob([buffer], { type: "application/pdf" }),
        filename: `${baseName(file.name)}-compressed.pdf`,
        originalSize: file.size,
      });
    });

  const savedPercent = result
    ? Math.round((1 - result.blob.size / result.originalSize) * 100)
    : 0;

  return (
    <ToolPageShell toolId="compress-pdf" error={error} status={status}>
      <FileDropzone
        files={files}
        onChange={(next) => {
          setFiles(next);
          setResult(null);
        }}
        accept="application/pdf,.pdf"
        hint={t("pdf.chooseOne")}
        disabled={busy}
      />
      <FormControl sx={{ mt: 3 }}>
        <RadioGroup
          value={mode}
          onChange={(e) => setMode(e.target.value as CompressMode)}
          aria-label={t("pdf.compress.mode")}
        >
          <FormControlLabel
            value="lossless"
            control={<Radio />}
            label={t(MODE_LABEL_KEYS.lossless)}
          />
          {(Object.keys(IMAGE_PRESETS) as (keyof typeof IMAGE_PRESETS)[]).map(
            (value) => (
              <FormControlLabel
                key={value}
                value={value}
                control={<Radio />}
                label={t(MODE_LABEL_KEYS[value])}
              />
            ),
          )}
        </RadioGroup>
      </FormControl>
      {mode !== "lossless" && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          {t("pdf.compress.warning")}
        </Alert>
      )}
      <Box sx={{ mt: 3 }}>
        <Button
          variant="contained"
          disableElevation
          onClick={compress}
          disabled={busy || files.length === 0}
        >
          {t("pdf.compress.button")}
        </Button>
      </Box>
      {result && (
        <Alert severity="success" sx={{ mt: 3 }}>
          <Typography variant="body2" sx={{ mb: 1.5 }}>
            {t("pdf.compress.result", {
              original: formatBytes(result.originalSize),
              compressed: formatBytes(result.blob.size),
            })}
            {savedPercent > 0
              ? t("pdf.compress.saved", { percent: savedPercent })
              : t("pdf.compress.notSmaller")}
          </Typography>
          <Button
            variant="contained"
            disableElevation
            size="small"
            onClick={() => downloadBlob(result.blob, result.filename)}
          >
            {t("pdf.compress.download")}
          </Button>
        </Alert>
      )}
    </ToolPageShell>
  );
}
