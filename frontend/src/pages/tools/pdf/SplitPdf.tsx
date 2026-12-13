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
import { useTranslation } from "../../../i18n/useTranslation";
import { LocalizedError } from "../../../i18n/errors";

type SplitMode = "extract" | "every";

export default function SplitPdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [mode, setMode] = useState<SplitMode>("extract");
  const [range, setRange] = useState("");
  const { t } = useTranslation();
  const { busy, error, status, run } = useToolTask();

  const split = () =>
    run(async (setStatus) => {
      const file = files[0];
      if (!file) throw new LocalizedError("pdf.error.chooseOne");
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
          setStatus(t("pdf.split.status", { current: i + 1, total }));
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
        hint={t("pdf.chooseOne")}
        disabled={busy}
      />
      <FormControl sx={{ mt: 3 }}>
        <RadioGroup
          value={mode}
          onChange={(e) => setMode(e.target.value as SplitMode)}
          aria-label={t("pdf.split.mode")}
        >
          <FormControlLabel
            value="extract"
            control={<Radio />}
            label={t("pdf.split.mode.extract")}
          />
          <FormControlLabel
            value="every"
            control={<Radio />}
            label={t("pdf.split.mode.every")}
          />
        </RadioGroup>
      </FormControl>
      {mode === "extract" && (
        <TextField
          label={t("pdf.pageRange")}
          placeholder={t("pdf.pageRange.placeholder", { example: "1-3, 5, 8-10" })}
          value={range}
          onChange={(e) => setRange(e.target.value)}
          fullWidth
          sx={{ mt: 2, maxWidth: 420 }}
          helperText={t("pdf.split.rangeHelper")}
        />
      )}
      <Box sx={{ mt: 3 }}>
        <Button
          variant="contained"
          disableElevation
          onClick={split}
          disabled={busy || files.length === 0}
        >
          {t("pdf.split.button")}
        </Button>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        {t("pdf.split.tip")}
      </Typography>
    </ToolPageShell>
  );
}
