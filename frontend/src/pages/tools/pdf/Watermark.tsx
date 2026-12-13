import { useState } from "react";
import { Box, Button, Slider, TextField, Typography } from "@mui/material";
import { StandardFonts, degrees, rgb } from "pdf-lib";
import { baseName, downloadBytes } from "../../../utils/download";
import { loadPdfDocument } from "../../../utils/pdf";
import FileDropzone from "../../../components/FileDropzone";
import ToolPageShell from "../../../components/ToolPageShell";
import { useToolTask } from "../../../hooks/useToolTask";

export default function Watermark() {
  const [files, setFiles] = useState<File[]>([]);
  const [text, setText] = useState("DRAFT");
  const [opacity, setOpacity] = useState(0.25);
  const [fontSize, setFontSize] = useState(60);
  const { busy, error, status, run } = useToolTask();

  const addWatermark = () =>
    run(async () => {
      const file = files[0];
      if (!file) throw new Error("請先揀一個 PDF 檔案。");
      const label = text.trim();
      if (label === "") throw new Error("請輸入浮水印文字。");
      if (!/^[\x20-\x7e]+$/.test(label)) {
        throw new Error(
          "浮水印暫時只支援英文字母、數字同符號（內置字體限制），請改用英文，例如 DRAFT / CONFIDENTIAL。",
        );
      }
      const doc = await loadPdfDocument(file);
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const angle = -45;
      const rad = (angle * Math.PI) / 180;
      for (const page of doc.getPages()) {
        const { width, height } = page.getSize();
        const textWidth = font.widthOfTextAtSize(label, fontSize);
        // Centre the rotated text on the page: pdf-lib rotates around the
        // draw origin, so offset by half the text vector.
        const x = width / 2 - (textWidth / 2) * Math.cos(rad);
        const y = height / 2 - (textWidth / 2) * Math.sin(rad) - fontSize / 3;
        page.drawText(label, {
          x,
          y,
          size: fontSize,
          font,
          color: rgb(0.55, 0.55, 0.55),
          opacity,
          rotate: degrees(angle),
        });
      }
      const bytes = await doc.save({ useObjectStreams: true });
      downloadBytes(bytes, `${baseName(file.name)}-watermarked.pdf`);
    });

  return (
    <ToolPageShell toolId="watermark" error={error} status={status}>
      <FileDropzone
        files={files}
        onChange={setFiles}
        accept="application/pdf,.pdf"
        hint="揀一個 PDF 檔案"
        disabled={busy}
      />
      <TextField
        label="浮水印文字（英文／數字）"
        value={text}
        onChange={(e) => setText(e.target.value)}
        fullWidth
        sx={{ mt: 3, maxWidth: 420 }}
        helperText="內置字體只支援英文字母、數字同符號；浮水印會斜向置於每頁中央"
      />
      <Box sx={{ mt: 3, maxWidth: 420 }}>
        <Typography variant="body2" gutterBottom>
          透明度：{Math.round(opacity * 100)}%
        </Typography>
        <Slider
          value={opacity}
          min={0.05}
          max={0.8}
          step={0.05}
          onChange={(_, v) => setOpacity(v as number)}
          aria-label="透明度"
        />
        <Typography variant="body2" gutterBottom sx={{ mt: 2 }}>
          字體大小：{fontSize}
        </Typography>
        <Slider
          value={fontSize}
          min={24}
          max={120}
          step={2}
          onChange={(_, v) => setFontSize(v as number)}
          aria-label="字體大小"
        />
      </Box>
      <Box sx={{ mt: 3 }}>
        <Button
          variant="contained"
          disableElevation
          onClick={addWatermark}
          disabled={busy || files.length === 0}
        >
          加浮水印並下載
        </Button>
      </Box>
    </ToolPageShell>
  );
}
