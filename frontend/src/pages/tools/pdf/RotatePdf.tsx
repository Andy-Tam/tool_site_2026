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
import { degrees } from "pdf-lib";
import { baseName, downloadBytes } from "../../../utils/download";
import { loadPdfDocument, parsePageRange } from "../../../utils/pdf";
import FileDropzone from "../../../components/FileDropzone";
import ToolPageShell from "../../../components/ToolPageShell";
import { useToolTask } from "../../../hooks/useToolTask";
import { useTranslation } from "../../../i18n/useTranslation";
import { LocalizedError } from "../../../i18n/errors";

export default function RotatePdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [angle, setAngle] = useState(90);
  const [range, setRange] = useState("");
  const { t } = useTranslation();
  const { busy, error, status, run } = useToolTask();

  const rotate = () =>
    run(async () => {
      const file = files[0];
      if (!file) throw new LocalizedError("pdf.error.chooseOne");
      const doc = await loadPdfDocument(file);
      const indices =
        range.trim() === ""
          ? doc.getPageIndices()
          : parsePageRange(range, doc.getPageCount());
      for (const index of indices) {
        const page = doc.getPage(index);
        const current = page.getRotation().angle;
        page.setRotation(degrees((current + angle) % 360));
      }
      const bytes = await doc.save({ useObjectStreams: true });
      downloadBytes(bytes, `${baseName(file.name)}-rotated.pdf`);
    });

  return (
    <ToolPageShell toolId="rotate-pdf" error={error} status={status}>
      <FileDropzone
        files={files}
        onChange={setFiles}
        accept="application/pdf,.pdf"
        hint={t("pdf.chooseOne")}
        disabled={busy}
      />
      <Box sx={{ display: "flex", gap: 2, mt: 3, flexWrap: "wrap" }}>
        <FormControl sx={{ minWidth: 180 }}>
          <InputLabel>{t("pdf.rotate.angle")}</InputLabel>
          <Select
            label={t("pdf.rotate.angle")}
            value={angle}
            onChange={(e) => setAngle(Number(e.target.value))}
          >
            <MenuItem value={90}>{t("pdf.rotate.clockwise")}</MenuItem>
            <MenuItem value={180}>180°</MenuItem>
            <MenuItem value={270}>{t("pdf.rotate.counterclockwise")}</MenuItem>
          </Select>
        </FormControl>
        <TextField
          label={t("pdf.rotate.rangeOptional")}
          placeholder={t("pdf.pageRange.placeholder", { example: "1-3, 5" })}
          value={range}
          onChange={(e) => setRange(e.target.value)}
          sx={{ minWidth: 240 }}
        />
      </Box>
      <Box sx={{ mt: 3 }}>
        <Button
          variant="contained"
          disableElevation
          onClick={rotate}
          disabled={busy || files.length === 0}
        >
          {t("pdf.rotate.button")}
        </Button>
      </Box>
    </ToolPageShell>
  );
}
