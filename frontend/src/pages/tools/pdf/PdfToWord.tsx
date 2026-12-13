import { useState } from "react";
import { Alert, Box, Button } from "@mui/material";
import { Document, Packer, PageBreak, Paragraph, TextRun } from "docx";
import { baseName, downloadBlob } from "../../../utils/download";
import { extractPdfText } from "../../../utils/pdf";
import FileDropzone from "../../../components/FileDropzone";
import ToolPageShell from "../../../components/ToolPageShell";
import { useToolTask } from "../../../hooks/useToolTask";
import { useTranslation } from "../../../i18n/useTranslation";
import { LocalizedError } from "../../../i18n/errors";

export default function PdfToWord() {
  const [files, setFiles] = useState<File[]>([]);
  const { t } = useTranslation();
  const { busy, error, status, run } = useToolTask();

  const convert = () =>
    run(async (setStatus) => {
      const file = files[0];
      if (!file) throw new LocalizedError("pdf.error.chooseOne");
      const pages = await extractPdfText(file, (page, total) =>
        setStatus(t("pdf.word.status.reading", { current: page, total })),
      );
      if (pages.every((p) => p.trim() === "")) {
        throw new LocalizedError("pdf.word.error.noText");
      }
      setStatus(t("pdf.word.status.generating"));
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
        {t("pdf.word.warning")}
      </Alert>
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
          onClick={convert}
          disabled={busy || files.length === 0}
        >
          {t("pdf.word.button")}
        </Button>
      </Box>
    </ToolPageShell>
  );
}
