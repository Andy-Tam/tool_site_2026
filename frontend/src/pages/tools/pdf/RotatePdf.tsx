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

export default function RotatePdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [angle, setAngle] = useState(90);
  const [range, setRange] = useState("");
  const { busy, error, status, run } = useToolTask();

  const rotate = () =>
    run(async () => {
      const file = files[0];
      if (!file) throw new Error("請先揀一個 PDF 檔案。");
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
        hint="揀一個 PDF 檔案"
        disabled={busy}
      />
      <Box sx={{ display: "flex", gap: 2, mt: 3, flexWrap: "wrap" }}>
        <FormControl sx={{ minWidth: 180 }}>
          <InputLabel>旋轉角度</InputLabel>
          <Select
            label="旋轉角度"
            value={angle}
            onChange={(e) => setAngle(Number(e.target.value))}
          >
            <MenuItem value={90}>順時針 90°</MenuItem>
            <MenuItem value={180}>180°</MenuItem>
            <MenuItem value={270}>逆時針 90°（270°）</MenuItem>
          </Select>
        </FormControl>
        <TextField
          label="頁數範圍（留空 = 全部）"
          placeholder="例如：1-3, 5"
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
          旋轉並下載
        </Button>
      </Box>
    </ToolPageShell>
  );
}
