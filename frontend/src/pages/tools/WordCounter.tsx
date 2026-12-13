import { useMemo, useState } from "react";
import { Box, Button, Paper, TextField, Typography } from "@mui/material";
import { useTranslation } from "../../i18n/useTranslation";
import { countWords, formatReadingTime } from "../../utils/word-count";
import ToolPageShell from "../../components/ToolPageShell";

export default function WordCounter() {
  const { t, language } = useTranslation();
  const fmt = new Intl.NumberFormat(language);
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const stats = useMemo(() => countWords(text), [text]);

  const copyText = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const items: { label: string; value: string }[] = [
    { label: t("dev.wordCounter.characters"), value: fmt.format(stats.characters) },
    {
      label: t("dev.wordCounter.charactersNoSpaces"),
      value: fmt.format(stats.charactersNoSpaces),
    },
    { label: t("dev.wordCounter.cjkCharacters"), value: fmt.format(stats.cjkCharacters) },
    { label: t("dev.wordCounter.words"), value: fmt.format(stats.words) },
    { label: t("dev.wordCounter.sentences"), value: fmt.format(stats.sentences) },
    { label: t("dev.wordCounter.paragraphs"), value: fmt.format(stats.paragraphs) },
    { label: t("dev.wordCounter.lines"), value: fmt.format(stats.lines) },
    {
      label: t("dev.wordCounter.readingTime"),
      value: formatReadingTime(stats.readingTimeMinutes, t),
    },
  ];

  return (
    <ToolPageShell toolId="word-counter">
      <TextField
        label={t("dev.wordCounter.inputLabel")}
        placeholder={t("dev.wordCounter.placeholder")}
        value={text}
        onChange={(e) => setText(e.target.value)}
        multiline
        minRows={10}
        fullWidth
        autoFocus
      />
      <Box sx={{ display: "flex", gap: 2, mt: 2, flexWrap: "wrap" }}>
        <Button variant="outlined" onClick={() => setText("")} disabled={text === ""}>
          {t("common.clear")}
        </Button>
        <Button variant="outlined" onClick={copyText} disabled={text === ""}>
          {copied ? t("common.copied") : t("dev.wordCounter.copyText")}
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
