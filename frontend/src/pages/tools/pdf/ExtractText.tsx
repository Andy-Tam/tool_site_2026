import { useState } from "react";
import { Alert, Box, Button, TextField } from "@mui/material";
import { locale } from "../../../config/locale";
import { baseName, downloadBlob } from "../../../utils/download";
import { extractPdfText } from "../../../utils/pdf";
import FileDropzone from "../../../components/FileDropzone";
import ToolPageShell from "../../../components/ToolPageShell";
import { useToolTask } from "../../../hooks/useToolTask";

export default function ExtractText() {
  const [files, setFiles] = useState<File[]>([]);
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const { busy, error, status, run } = useToolTask();

  const extract = () =>
    run(async (setStatus) => {
      const file = files[0];
      if (!file) throw new Error("請先揀一個 PDF 檔案。");
      const pages = await extractPdfText(file, (page, total) =>
        setStatus(`提取緊第 ${page} / ${total} 頁文字…`),
      );
      const combined = pages
        .map((pageText, index) => `--- 第 ${index + 1} 頁 ---\n${pageText}`)
        .join("\n\n");
      setText(combined);
      if (pages.every((p) => p.trim() === "")) {
        throw new Error(
          "呢份 PDF 提取唔到文字，可能係掃描圖片版 PDF（需要 OCR 先可以讀到文字）。",
        );
      }
    });

  const copyText = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const downloadText = () => {
    const name = files[0] ? `${baseName(files[0].name)}.txt` : "extracted.txt";
    downloadBlob(new Blob([text], { type: "text/plain;charset=utf-8" }), name);
  };

  return (
    <ToolPageShell toolId="extract-text" error={error} status={status}>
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
          onClick={extract}
          disabled={busy || files.length === 0}
        >
          提取文字
        </Button>
      </Box>
      {text !== "" && (
        <>
          <TextField
            label="提取結果"
            value={text}
            onChange={(e) => setText(e.target.value)}
            multiline
            minRows={12}
            fullWidth
            sx={{ mt: 3 }}
          />
          <Box sx={{ display: "flex", gap: 2, mt: 2, flexWrap: "wrap" }}>
            <Button variant="outlined" onClick={copyText}>
              {copied ? locale.common.copied : `${locale.common.copy}全部`}
            </Button>
            <Button variant="outlined" onClick={downloadText}>
              下載 .txt
            </Button>
          </Box>
        </>
      )}
      <Alert severity="info" variant="outlined" sx={{ mt: 3 }}>
        掃描圖片版 PDF 冇內嵌文字，提取唔到內容；嗰類檔案需要 OCR，暫時未支援。
      </Alert>
    </ToolPageShell>
  );
}
