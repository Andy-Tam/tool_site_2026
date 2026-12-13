import { useMemo, useState } from "react";
import { Box, Button, Paper, TextField, Typography } from "@mui/material";
import { locale } from "../../config/locale";
import { countWords, formatReadingTime } from "../../utils/word-count";
import ToolPageShell from "../../components/ToolPageShell";

export default function WordCounter() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const stats = useMemo(() => countWords(text), [text]);

  const copyText = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const items: { label: string; value: string }[] = [
    { label: "字元（連空格）", value: stats.characters.toLocaleString() },
    { label: "字元（不計空格）", value: stats.charactersNoSpaces.toLocaleString() },
    { label: "中文字", value: stats.cjkCharacters.toLocaleString() },
    { label: "英文單字", value: stats.words.toLocaleString() },
    { label: "句子", value: stats.sentences.toLocaleString() },
    { label: "段落", value: stats.paragraphs.toLocaleString() },
    { label: "行數", value: stats.lines.toLocaleString() },
    { label: "預計閱讀時間", value: formatReadingTime(stats.readingTimeMinutes) },
  ];

  return (
    <ToolPageShell toolId="word-counter">
      <TextField
        label="輸入或貼上文字"
        placeholder="喺呢度輸入或者貼上文字，統計會即時更新…"
        value={text}
        onChange={(e) => setText(e.target.value)}
        multiline
        minRows={10}
        fullWidth
        autoFocus
      />
      <Box sx={{ display: "flex", gap: 2, mt: 2, flexWrap: "wrap" }}>
        <Button variant="outlined" onClick={() => setText("")} disabled={text === ""}>
          {locale.common.clear}
        </Button>
        <Button variant="outlined" onClick={copyText} disabled={text === ""}>
          {copied ? locale.common.copied : `${locale.common.copy}文字`}
        </Button>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(4, 1fr)" },
          gap: 2,
          mt: 4,
        }}
      >
        {items.map((item) => (
          <Paper key={item.label} variant="outlined" elevation={0} sx={{ p: 2, borderRadius: 3, textAlign: "center" }}>
            <Typography variant="h5" component="p" sx={{ fontWeight: 700 }}>
              {item.value}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {item.label}
            </Typography>
          </Paper>
        ))}
      </Box>
    </ToolPageShell>
  );
}
