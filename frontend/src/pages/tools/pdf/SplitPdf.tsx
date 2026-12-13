import { useState } from "react";
import {
  Box,
  Button,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from "@mui/material";
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";
import { baseName, downloadBlob, downloadBytes } from "../../../utils/download";
import { loadPdfDocument, parsePageRange } from "../../../utils/pdf";
import FileDropzone from "../../../components/FileDropzone";
import ToolPageShell from "../../../components/ToolPageShell";
import { useToolTask } from "../../../hooks/useToolTask";

type SplitMode = "extract" | "every";

export default function SplitPdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [mode, setMode] = useState<SplitMode>("extract");
  const [range, setRange] = useState("");
  const { busy, error, status, run } = useToolTask();

  const split = () =>
    run(async (setStatus) => {
      const file = files[0];
      if (!file) throw new Error("請先揀一個 PDF 檔案。");
      const doc = await loadPdfDocument(file);
      const total = doc.getPageCount();
      if (mode === "extract") {
        const indices = parsePageRange(range, total);
        const out = await PDFDocument.create();
        const pages = await out.copyPages(doc, indices);
        pages.forEach((page) => out.addPage(page));
        const bytes = await out.save({ useObjectStreams: true });
        downloadBytes(bytes, `${baseName(file.name)}-extracted.pdf`);
      } else {
        const zip = new JSZip();
        for (let i = 0; i < total; i += 1) {
          setStatus(`分割緊第 ${i + 1} / ${total} 頁…`);
          const out = await PDFDocument.create();
          const [page] = await out.copyPages(doc, [i]);
          out.addPage(page);
          const bytes = await out.save({ useObjectStreams: true });
          zip.file(
            `${baseName(file.name)}-page-${String(i + 1).padStart(3, "0")}.pdf`,
            bytes,
          );
        }
        const blob = await zip.generateAsync({ type: "blob" });
        downloadBlob(blob, `${baseName(file.name)}-split.zip`);
      }
    });

  return (
    <ToolPageShell toolId="split-pdf" error={error} status={status}>
      <FileDropzone
        files={files}
        onChange={setFiles}
        accept="application/pdf,.pdf"
        hint="揀一個 PDF 檔案"
        disabled={busy}
      />
      <FormControl sx={{ mt: 3 }}>
        <RadioGroup
          value={mode}
          onChange={(e) => setMode(e.target.value as SplitMode)}
          aria-label="分割模式"
        >
          <FormControlLabel
            value="extract"
            control={<Radio />}
            label="提取指定頁數，合成一個 PDF"
          />
          <FormControlLabel
            value="every"
            control={<Radio />}
            label="每一頁分割成獨立 PDF，打包 ZIP 下載"
          />
        </RadioGroup>
      </FormControl>
      {mode === "extract" && (
        <TextField
          label="頁數範圍"
          placeholder="例如：1-3, 5, 8-10"
          value={range}
          onChange={(e) => setRange(e.target.value)}
          fullWidth
          sx={{ mt: 2, maxWidth: 420 }}
          helperText="用逗號分隔，可以寫範圍（1-3）或者單頁（5）"
        />
      )}
      <Box sx={{ mt: 3 }}>
        <Button
          variant="contained"
          disableElevation
          onClick={split}
          disabled={busy || files.length === 0}
        >
          分割並下載
        </Button>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        提示：提取模式會按你輸入嘅次序排列頁面，重複頁數只會出現一次。
      </Typography>
    </ToolPageShell>
  );
}
