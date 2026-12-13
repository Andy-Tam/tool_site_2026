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
import { StandardFonts, rgb } from "pdf-lib";
import { baseName, downloadBytes } from "../../../utils/download";
import { loadPdfDocument } from "../../../utils/pdf";
import FileDropzone from "../../../components/FileDropzone";
import ToolPageShell from "../../../components/ToolPageShell";
import { useToolTask } from "../../../hooks/useToolTask";
import { useTranslation } from "../../../i18n/useTranslation";
import { LocalizedError } from "../../../i18n/errors";

type Position = "bottom-center" | "bottom-right" | "top-right";
type Format = "plain" | "of-total";

export default function PageNumbers() {
  const [files, setFiles] = useState<File[]>([]);
  const [position, setPosition] = useState<Position>("bottom-center");
  const [format, setFormat] = useState<Format>("plain");
  const [startAt, setStartAt] = useState("1");
  const [fontSize, setFontSize] = useState("11");
  const { t } = useTranslation();
  const { busy, error, status, run } = useToolTask();

  const addNumbers = () =>
    run(async () => {
      const file = files[0];
      if (!file) throw new LocalizedError("pdf.error.chooseOne");
      const start = Number(startAt);
      const size = Number(fontSize);
      if (!Number.isInteger(start) || start < 0) {
        throw new LocalizedError("pdf.pageNumbers.error.start");
      }
      if (!Number.isFinite(size) || size < 6 || size > 36) {
        throw new LocalizedError("pdf.pageNumbers.error.fontSize");
      }
      const doc = await loadPdfDocument(file);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const total = doc.getPageCount();
      doc.getPages().forEach((page, index) => {
        const number = start + index;
        const label =
          format === "of-total" ? `${number} / ${start + total - 1}` : `${number}`;
        const textWidth = font.widthOfTextAtSize(label, size);
        const { width, height } = page.getSize();
        const margin = 36;
        const x =
          position === "bottom-center"
            ? (width - textWidth) / 2
            : width - margin - textWidth;
        const y = position === "top-right" ? height - margin : margin - size;
        page.drawText(label, {
          x,
          y,
          size,
          font,
          color: rgb(0.35, 0.35, 0.35),
        });
      });
      const bytes = await doc.save({ useObjectStreams: true });
      downloadBytes(bytes, `${baseName(file.name)}-numbered.pdf`);
    });

  return (
    <ToolPageShell toolId="page-numbers" error={error} status={status}>
      <FileDropzone
        files={files}
        onChange={setFiles}
        accept="application/pdf,.pdf"
        hint={t("pdf.chooseOne")}
        disabled={busy}
      />
      <Box sx={{ display: "flex", gap: 2, mt: 3, flexWrap: "wrap" }}>
        <FormControl sx={{ minWidth: 180 }}>
          <InputLabel>{t("pdf.pageNumbers.position")}</InputLabel>
          <Select
            label={t("pdf.pageNumbers.position")}
            value={position}
            onChange={(e) => setPosition(e.target.value as Position)}
          >
            <MenuItem value="bottom-center">
              {t("pdf.pageNumbers.position.bottomCenter")}
            </MenuItem>
            <MenuItem value="bottom-right">
              {t("pdf.pageNumbers.position.bottomRight")}
            </MenuItem>
            <MenuItem value="top-right">
              {t("pdf.pageNumbers.position.topRight")}
            </MenuItem>
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 180 }}>
          <InputLabel>{t("pdf.pageNumbers.format")}</InputLabel>
          <Select
            label={t("pdf.pageNumbers.format")}
            value={format}
            onChange={(e) => setFormat(e.target.value as Format)}
          >
            <MenuItem value="plain">1</MenuItem>
            <MenuItem value="of-total">{t("pdf.pageNumbers.format.ofTotal")}</MenuItem>
          </Select>
        </FormControl>
        <TextField
          label={t("pdf.pageNumbers.startAt")}
          type="number"
          value={startAt}
          onChange={(e) => setStartAt(e.target.value)}
          sx={{ width: 130 }}
        />
        <TextField
          label={t("pdf.fontSize")}
          type="number"
          value={fontSize}
          onChange={(e) => setFontSize(e.target.value)}
          sx={{ width: 130 }}
        />
      </Box>
      <Box sx={{ mt: 3 }}>
        <Button
          variant="contained"
          disableElevation
          onClick={addNumbers}
          disabled={busy || files.length === 0}
        >
          {t("pdf.pageNumbers.button")}
        </Button>
      </Box>
    </ToolPageShell>
  );
}
