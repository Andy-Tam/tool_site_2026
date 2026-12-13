import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";
import PageLayout from "../../components/PageLayout";
import { useTranslation } from "../../i18n/useTranslation";

export default function Contact() {
  const { t } = useTranslation();
  return (
    <PageLayout
      title={t("footer.contact")}
      subtitle={t("contact.subtitle")}
      paper
    >
      <Typography variant="body1" sx={{ lineHeight: 1.8, mb: 3, color: "text.secondary" }}>
        {t("contact.body")}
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
          {t("contact.githubIssues")}
        </Button>
        <Button variant="outlined" component={RouterLink} to="/">
          {t("nav.backHome")}
        </Button>
      </Box>
    </PageLayout>
  );
}
