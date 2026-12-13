import { useState } from "react";
import { Box, Button } from "@mui/material";
import { PDFDocument } from "pdf-lib";
import { downloadBytes } from "../../../utils/download";
import { loadPdfDocument } from "../../../utils/pdf";
import FileDropzone from "../../../components/FileDropzone";
import ToolPageShell from "../../../components/ToolPageShell";
import { useToolTask } from "../../../hooks/useToolTask";

export default function MergePdf() {
  const [files, setFiles] = useState<File[]>([]);
  const { busy, error, status, run } = useToolTask();

  const merge = () =>
    run(async (setStatus) => {
      if (files.length < 2) throw new Error("請揀至少兩個 PDF 檔案嚟合併。");
      const merged = await PDFDocument.create();
      for (const [index, file] of files.entries()) {
        setStatus(`處理緊第 ${index + 1} / ${files.length} 個檔案：${file.name}`);
        const doc = await loadPdfDocument(file);
        const pages = await merged.copyPages(doc, doc.getPageIndices());
        pages.forEach((page) => merged.addPage(page));
      }
      const bytes = await merged.save({ useObjectStreams: true });
      downloadBytes(bytes, "merged.pdf");
    });

  return (
    <ToolPageShell toolId="merge-pdf" error={error} status={status}>
      <FileDropzone
        files={files}
        onChange={setFiles}
        accept="application/pdf,.pdf"
        multiple
        reorderable
        hint="可以揀多個 PDF，用上下箭咀調整合併次序"
        disabled={busy}
      />
      <Box sx={{ mt: 3 }}>
        <Button
          variant="contained"
          disableElevation
          onClick={merge}
          disabled={busy || files.length < 2}
        >
          合併並下載
        </Button>
      </Box>
    </ToolPageShell>
  );
}
