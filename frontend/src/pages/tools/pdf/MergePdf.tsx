import { useState } from "react";
import { Box, Button } from "@mui/material";
import { PDFDocument } from "pdf-lib";
import { downloadBytes } from "../../../utils/download";
import { loadPdfDocument } from "../../../utils/pdf";
import FileDropzone from "../../../components/FileDropzone";
import ToolPageShell from "../../../components/ToolPageShell";
import { useToolTask } from "../../../hooks/useToolTask";
import { useTranslation } from "../../../i18n/useTranslation";
import { LocalizedError } from "../../../i18n/errors";

export default function MergePdf() {
  const [files, setFiles] = useState<File[]>([]);
  const { t } = useTranslation();
  const { busy, error, status, run } = useToolTask();

  const merge = () =>
    run(async (setStatus) => {
      if (files.length < 2) throw new LocalizedError("pdf.merge.error.atLeastTwo");
      const merged = await PDFDocument.create();
      for (const [index, file] of files.entries()) {
        setStatus(
          t("pdf.merge.status", {
            current: index + 1,
            total: files.length,
            name: file.name,
          }),
        );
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
        hint={t("pdf.merge.hint")}
        disabled={busy}
      />
      <Box sx={{ mt: 3 }}>
        <Button
          variant="contained"
          disableElevation
          onClick={merge}
          disabled={busy || files.length < 2}
        >
          {t("pdf.merge.button")}
        </Button>
      </Box>
    </ToolPageShell>
  );
}
