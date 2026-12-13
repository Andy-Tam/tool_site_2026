import { useState } from "react";
import { Alert, Box, Button } from "@mui/material";
import { Document, Packer, PageBreak, Paragraph, TextRun } from "docx";
import { baseName, downloadBlob } from "../../../utils/download";
import { extractPdfText } from "../../../utils/pdf";
import FileDropzone from "../../../components/FileDropzone";
import ToolPageShell from "../../../components/ToolPageShell";
import { useToolTask } from "../../../hooks/useToolTask";

export default function PdfToWord() {
  const [files, setFiles] = useState<File[]>([]);
  const { busy, error, status, run } = useToolTask();

  const convert = () =>
    run(async (setStatus) => {
      const file = files[0];
      if (!file) throw new Error("請先揀一個 PDF 檔案。");
      const pages = await extractPdfText(file, (page, total) =>
        setStatus(`讀取緊第 ${page} / ${total} 頁…`),
      );
      if (pages.every((p) => p.trim() === "")) {
        throw new Error(
          "呢份 PDF 提取唔到文字，可能係掃描圖片版 PDF（需要 OCR 先可以轉換）。",
        );
      }
      setStatus("產生 Word 文件中…");
      const children: Paragraph[] = [];
      pages.forEach((pageText, pageIndex) => {
        if (pageIndex > 0) {
          children.push(new Paragraph({ children: [new PageBreak()] }));
        }
        const lines = pageText.split("\n");
        for (const line of lines) {
          children.push(
            new Paragraph({
              children: line === "" ? [] : [new TextRun(line)],
              spacing: { after: 120 },
            }),
          );
        }
      });
      const doc = new Document({
        sections: [{ children }],
      });
      const blob = await Packer.toBlob(doc);
      downloadBlob(blob, `${baseName(file.name)}.docx`);
    });

  return (
    <ToolPageShell toolId="pdf-to-word" error={error} status={status}>
      <Alert severity="warning" sx={{ mb: 3 }}>
        呢個係文字版轉換：只會保留 PDF 入面嘅文字，原始排版、字體、表格同圖片唔會保留。掃描圖片版
        PDF 亦無法轉換。
      </Alert>
      <FileDropzone
        files={files}
        onChange={setFiles}
        accept="application/pdf,.pdf"
        hint="揀一個 PDF 檔案"
        disabled={busy}
      />
      <Box sx={{ mt: 3 }}>
        <Button
          variant="contained"
          disableElevation
          onClick={convert}
          disabled={busy || files.length === 0}
        >
          轉換並下載 .docx
        </Button>
      </Box>
    </ToolPageShell>
  );
}
