import { useState } from "react";
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import JSZip from "jszip";
import { baseName, downloadBlob } from "../../../utils/download";
import {
  canvasToBlob,
  loadPdfJsDocument,
  renderPageToCanvas,
} from "../../../utils/pdf";
import FileDropzone from "../../../components/FileDropzone";
import ToolPageShell from "../../../components/ToolPageShell";
import { useToolTask } from "../../../hooks/useToolTask";

type ImageFormat = "png" | "jpeg";

export default function PdfToImages() {
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<ImageFormat>("png");
  const [scale, setScale] = useState(2);
  const [pageNumber, setPageNumber] = useState("1");
  const { busy, error, status, run } = useToolTask();

  const extension = format === "png" ? "png" : "jpg";
  const mime = format === "png" ? "image/png" : "image/jpeg";

  const renderOne = (page: number) =>
    run(async () => {
      const file = files[0];
      if (!file) throw new Error("請先揀一個 PDF 檔案。");
      const pdf = await loadPdfJsDocument(file);
      if (!Number.isInteger(page) || page < 1 || page > pdf.numPages) {
        throw new Error(`頁數超出範圍：呢份文件只有 ${pdf.numPages} 頁。`);
      }
      const canvas = await renderPageToCanvas(pdf, page, scale);
      const blob = await canvasToBlob(canvas, mime);
      downloadBlob(blob, `${baseName(file.name)}-page-${page}.${extension}`);
    });

  const renderAll = () =>
    run(async (setStatus) => {
      const file = files[0];
      if (!file) throw new Error("請先揀一個 PDF 檔案。");
      const pdf = await loadPdfJsDocument(file);
      const zip = new JSZip();
      for (let i = 1; i <= pdf.numPages; i += 1) {
        setStatus(`轉換緊第 ${i} / ${pdf.numPages} 頁…`);
        const canvas = await renderPageToCanvas(pdf, i, scale);
        const blob = await canvasToBlob(canvas, mime);
        zip.file(
          `${baseName(file.name)}-page-${String(i).padStart(3, "0")}.${extension}`,
          blob,
        );
      }
      const blob = await zip.generateAsync({ type: "blob" });
      downloadBlob(blob, `${baseName(file.name)}-images.zip`);
    });

  return (
    <ToolPageShell toolId="pdf-to-images" error={error} status={status}>
      <FileDropzone
        files={files}
        onChange={setFiles}
        accept="application/pdf,.pdf"
        hint="揀一個 PDF 檔案"
        disabled={busy}
      />
      <Box sx={{ display: "flex", gap: 2, mt: 3, flexWrap: "wrap" }}>
        <FormControl sx={{ minWidth: 160 }}>
          <InputLabel>圖片格式</InputLabel>
          <Select
            label="圖片格式"
            value={format}
            onChange={(e) => setFormat(e.target.value as ImageFormat)}
          >
            <MenuItem value="png">PNG（清晰）</MenuItem>
            <MenuItem value="jpeg">JPG（檔案較細）</MenuItem>
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 160 }}>
          <InputLabel>解像度</InputLabel>
          <Select
            label="解像度"
            value={scale}
            onChange={(e) => setScale(Number(e.target.value))}
          >
            <MenuItem value={1}>標準（1x）</MenuItem>
            <MenuItem value={2}>高清（2x）</MenuItem>
            <MenuItem value={3}>超高清（3x）</MenuItem>
          </Select>
        </FormControl>
        <TextField
          label="單頁下載：頁數"
          type="number"
          value={pageNumber}
          onChange={(e) => setPageNumber(e.target.value)}
          sx={{ width: 160 }}
        />
      </Box>
      <Box sx={{ display: "flex", gap: 2, mt: 3, flexWrap: "wrap" }}>
        <Button
          variant="contained"
          disableElevation
          onClick={renderAll}
          disabled={busy || files.length === 0}
        >
          全部頁面打包 ZIP 下載
        </Button>
        <Button
          variant="outlined"
          onClick={() => renderOne(Number(pageNumber))}
          disabled={busy || files.length === 0}
        >
          只下載指定頁
        </Button>
      </Box>
    </ToolPageShell>
  );
}
