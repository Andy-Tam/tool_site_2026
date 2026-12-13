import { useState } from "react";
import { Alert, Box, Button, TextField } from "@mui/material";
import { baseName, downloadBlob } from "../../../utils/download";
import { extractPdfText } from "../../../utils/pdf";
import FileDropzone from "../../../components/FileDropzone";
import ToolPageShell from "../../../components/ToolPageShell";
import { useToolTask } from "../../../hooks/useToolTask";
import { useTranslation } from "../../../i18n/useTranslation";
import { LocalizedError } from "../../../i18n/errors";

export default function ExtractText() {
  const [files, setFiles] = useState<File[]>([]);
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const { t } = useTranslation();
  const { busy, error, status, run } = useToolTask();

  const extract = () =>
    run(async (setStatus) => {
      const file = files[0];
      if (!file) throw new LocalizedError("pdf.error.chooseOne");
      const pages = await extractPdfText(file, (page, total) =>
        setStatus(t("pdf.extract.status", { current: page, total })),
      );
      const combined = pages
        .map(
          (pageText, index) =>
            `${t("pdf.extract.pageSeparator", { page: index + 1 })}\n${pageText}`,
        )
        .join("\n\n");
      setText(combined);
      if (pages.every((p) => p.trim() === "")) {
        throw new LocalizedError("pdf.extract.error.noText");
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
        hint={t("pdf.chooseOne")}
        disabled={busy}
      />
      <Box sx={{ mt: 3 }}>
        <Button
          variant="contained"
          disableElevation
          onClick={extract}
          disabled={busy || files.length === 0}
        >
          {t("tool.extract-text.name")}
        </Button>
      </Box>
      {text !== "" && (
        <>
          <TextField
            label={t("pdf.extract.result")}
            value={text}
            onChange={(e) => setText(e.target.value)}
            multiline
            minRows={12}
            fullWidth
            sx={{ mt: 3 }}
          />
          <Box sx={{ display: "flex", gap: 2, mt: 2, flexWrap: "wrap" }}>
            <Button variant="outlined" onClick={copyText}>
              {copied ? t("common.copied") : t("pdf.extract.copyAll")}
            </Button>
            <Button variant="outlined" onClick={downloadText}>
              {t("pdf.extract.downloadTxt")}
            </Button>
          </Box>
        </>
      )}
      <Alert severity="info" variant="outlined" sx={{ mt: 3 }}>
        {t("pdf.extract.scannedNote")}
      </Alert>
    </ToolPageShell>
  );
}
