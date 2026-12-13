import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";
import { locale } from "../../config/locale";
import PageLayout from "../../components/PageLayout";

export default function Contact() {
  return (
    <PageLayout
      title={locale.footer.contact}
      subtitle="有問題、建議，或者想加新工具？歡迎聯絡。"
      paper
    >
      <Typography variant="body1" sx={{ lineHeight: 1.8, mb: 3, color: "text.secondary" }}>
        本站暫時未提供聯絡電郵。如果你發現工具出錯、有功能建議，或者想提出新工具嘅想法，可以去
        GitHub repo 開 issue，我哋會喺嗰度跟進。
      </Typography>
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
        <Button
          variant="contained"
          disableElevation
          component="a"
          href="https://github.com/Andy-Tam/tool_site_2026/issues"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub Issues
        </Button>
        <Button variant="outlined" component={RouterLink} to="/">
          {locale.nav.backHome}
        </Button>
      </Box>
    </PageLayout>
  );
}
