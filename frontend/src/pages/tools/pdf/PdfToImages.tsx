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
import { useTranslation } from "../../../i18n/useTranslation";
import { LocalizedError } from "../../../i18n/errors";

type ImageFormat = "png" | "jpeg";

export default function PdfToImages() {
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<ImageFormat>("png");
  const [scale, setScale] = useState(2);
  const [pageNumber, setPageNumber] = useState("1");
  const { t } = useTranslation();
  const { busy, error, status, run } = useToolTask();

  const extension = format === "png" ? "png" : "jpg";
  const mime = format === "png" ? "image/png" : "image/jpeg";

  const renderOne = (page: number) =>
    run(async () => {
      const file = files[0];
      if (!file) throw new LocalizedError("pdf.error.chooseOne");
      const pdf = await loadPdfJsDocument(file);
      if (!Number.isInteger(page) || page < 1 || page > pdf.numPages) {
        throw new LocalizedError("pdf.toImages.error.pageOutOfRange", {
          total: pdf.numPages,
        });
      }
      const canvas = await renderPageToCanvas(pdf, page, scale);
      const blob = await canvasToBlob(canvas, mime);
      downloadBlob(blob, `${baseName(file.name)}-page-${page}.${extension}`);
    });

  const renderAll = () =>
    run(async (setStatus) => {
      const file = files[0];
      if (!file) throw new LocalizedError("pdf.error.chooseOne");
      const pdf = await loadPdfJsDocument(file);
      const zip = new JSZip();
      for (let i = 1; i <= pdf.numPages; i += 1) {
        setStatus(t("pdf.toImages.status", { current: i, total: pdf.numPages }));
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
        hint={t("pdf.chooseOne")}
        disabled={busy}
      />
      <Box sx={{ display: "flex", gap: 2, mt: 3, flexWrap: "wrap" }}>
        <FormControl sx={{ minWidth: 160 }}>
          <InputLabel>{t("pdf.toImages.format")}</InputLabel>
          <Select
            label={t("pdf.toImages.format")}
            value={format}
            onChange={(e) => setFormat(e.target.value as ImageFormat)}
          >
            <MenuItem value="png">{t("pdf.toImages.format.png")}</MenuItem>
            <MenuItem value="jpeg">{t("pdf.toImages.format.jpg")}</MenuItem>
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 160 }}>
          <InputLabel>{t("pdf.toImages.resolution")}</InputLabel>
          <Select
            label={t("pdf.toImages.resolution")}
            value={scale}
            onChange={(e) => setScale(Number(e.target.value))}
          >
            <MenuItem value={1}>{t("pdf.toImages.resolution.standard")}</MenuItem>
            <MenuItem value={2}>{t("pdf.toImages.resolution.high")}</MenuItem>
            <MenuItem value={3}>{t("pdf.toImages.resolution.ultra")}</MenuItem>
          </Select>
        </FormControl>
        <TextField
          label={t("pdf.toImages.singlePage")}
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
          {t("pdf.toImages.downloadAll")}
        </Button>
        <Button
          variant="outlined"
          onClick={() => renderOne(Number(pageNumber))}
          disabled={busy || files.length === 0}
        >
          {t("pdf.toImages.downloadSingle")}
        </Button>
      </Box>
    </ToolPageShell>
  );
}
