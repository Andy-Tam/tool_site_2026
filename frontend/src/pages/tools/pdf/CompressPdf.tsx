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

type CompressMode = "lossless" | "light" | "balanced" | "strong";

const IMAGE_PRESETS: Record<
  Exclude<CompressMode, "lossless">,
  { scale: number; quality: number; label: string }
> = {
  light: { scale: 2, quality: 0.85, label: "圖片壓縮・輕度（較清晰）" },
  balanced: { scale: 1.5, quality: 0.75, label: "圖片壓縮・均衡（推薦）" },
  strong: { scale: 1, quality: 0.6, label: "圖片壓縮・強力（檔案最細）" },
};

interface Result {
  blob: Blob;
  filename: string;
  originalSize: number;
}

export default function CompressPdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [mode, setMode] = useState<CompressMode>("lossless");
  const [result, setResult] = useState<Result | null>(null);
  const { busy, error, status, run } = useToolTask();

  const compress = () =>
    run(async (setStatus) => {
      const file = files[0];
      if (!file) throw new Error("請先揀一個 PDF 檔案。");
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
          setStatus(`壓縮緊第 ${i} / ${pdf.numPages} 頁…`);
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
        hint="揀一個 PDF 檔案"
        disabled={busy}
      />
      <FormControl sx={{ mt: 3 }}>
        <RadioGroup
          value={mode}
          onChange={(e) => setMode(e.target.value as CompressMode)}
          aria-label="壓縮模式"
        >
          <FormControlLabel
            value="lossless"
            control={<Radio />}
            label="無損重新打包（保留文字同畫質，縮減幅度視乎檔案）"
          />
          {Object.entries(IMAGE_PRESETS).map(([value, preset]) => (
            <FormControlLabel
              key={value}
              value={value}
              control={<Radio />}
              label={preset.label}
            />
          ))}
        </RadioGroup>
      </FormControl>
      {mode !== "lossless" && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          圖片壓縮會將每一頁轉成圖片：文字會變成圖片，唔可以再選取或搜尋，適合掃描文件同圖片為主嘅 PDF。
        </Alert>
      )}
      <Box sx={{ mt: 3 }}>
        <Button
          variant="contained"
          disableElevation
          onClick={compress}
          disabled={busy || files.length === 0}
        >
          開始壓縮
        </Button>
      </Box>
      {result && (
        <Alert severity="success" sx={{ mt: 3 }}>
          <Typography variant="body2" sx={{ mb: 1.5 }}>
            原本 {formatBytes(result.originalSize)} → 壓縮後{" "}
            {formatBytes(result.blob.size)}
            {savedPercent > 0
              ? `（細咗 ${savedPercent}%）`
              : "（呢個模式冇令檔案變細，可以試下圖片壓縮）"}
          </Typography>
          <Button
            variant="contained"
            disableElevation
            size="small"
            onClick={() => downloadBlob(result.blob, result.filename)}
          >
            下載壓縮後 PDF
          </Button>
        </Alert>
      )}
    </ToolPageShell>
  );
}
