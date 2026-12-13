import { useState } from "react";
import {
  Box,
  Button,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
} from "@mui/material";
import { PDFDocument, type PDFImage } from "pdf-lib";
import { canvasToBlob } from "../../../utils/pdf";
import { downloadBytes } from "../../../utils/download";
import FileDropzone from "../../../components/FileDropzone";
import ToolPageShell from "../../../components/ToolPageShell";
import { useToolTask } from "../../../hooks/useToolTask";

type PageSizeMode = "fit" | "a4";

const A4 = { width: 595.28, height: 841.89 };

async function embedImage(doc: PDFDocument, file: File): Promise<PDFImage> {
  const bytes = await file.arrayBuffer();
  if (file.type === "image/jpeg" || /\.jpe?g$/i.test(file.name)) {
    return doc.embedJpg(bytes);
  }
  if (file.type === "image/png" || /\.png$/i.test(file.name)) {
    return doc.embedPng(bytes);
  }
  // Other formats (WebP, GIF, BMP…): decode via canvas and re-encode as JPEG.
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error(`「${file.name}」無法讀取，請轉用 JPG 或 PNG。`);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  const jpeg = await canvasToBlob(canvas, "image/jpeg", 0.92);
  return doc.embedJpg(await jpeg.arrayBuffer());
}

export default function ImagesToPdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [mode, setMode] = useState<PageSizeMode>("fit");
  const { busy, error, status, run } = useToolTask();

  const convert = () =>
    run(async (setStatus) => {
      if (files.length === 0) throw new Error("請先揀至少一張圖片。");
      const doc = await PDFDocument.create();
      for (const [index, file] of files.entries()) {
        setStatus(`處理緊第 ${index + 1} / ${files.length} 張圖片：${file.name}`);
        const image = await embedImage(doc, file);
        if (mode === "fit") {
          const page = doc.addPage([image.width, image.height]);
          page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
        } else {
          const page = doc.addPage([A4.width, A4.height]);
          const margin = 36;
          const scale = Math.min(
            (A4.width - margin * 2) / image.width,
            (A4.height - margin * 2) / image.height,
          );
          const width = image.width * scale;
          const height = image.height * scale;
          page.drawImage(image, {
            x: (A4.width - width) / 2,
            y: (A4.height - height) / 2,
            width,
            height,
          });
        }
      }
      const bytes = await doc.save({ useObjectStreams: true });
      downloadBytes(bytes, "images.pdf");
    });

  return (
    <ToolPageShell toolId="images-to-pdf" error={error} status={status}>
      <FileDropzone
        files={files}
        onChange={setFiles}
        accept="image/*"
        multiple
        reorderable
        hint="可以揀多張圖片（JPG、PNG、WebP 等），用上下箭咀調整次序"
        disabled={busy}
      />
      <FormControl sx={{ mt: 3 }}>
        <RadioGroup
          value={mode}
          onChange={(e) => setMode(e.target.value as PageSizeMode)}
          aria-label="頁面大小"
        >
          <FormControlLabel value="fit" control={<Radio />} label="頁面貼合圖片大小" />
          <FormControlLabel value="a4" control={<Radio />} label="A4 頁面（圖片置中縮放）" />
        </RadioGroup>
      </FormControl>
      <Box sx={{ mt: 3 }}>
        <Button
          variant="contained"
          disableElevation
          onClick={convert}
          disabled={busy || files.length === 0}
        >
          轉換並下載 PDF
        </Button>
      </Box>
    </ToolPageShell>
  );
}
