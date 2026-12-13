import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";
import PageLayout from "../../components/PageLayout";
import { useTranslation } from "../../i18n/useTranslation";

export default function About() {
  const { t } = useTranslation();
  const site = t("site.name");
  return (
    <PageLayout
      title={t("footer.about")}
      subtitle={t("about.subtitle", { site })}
      paper
    >
      <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
        {t("about.heading1")}
      </Typography>
      <Typography variant="body1" sx={{ lineHeight: 1.8, mb: 3, color: "text.secondary" }}>
        {t("about.body1", { site })}
      </Typography>
      <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
        {t("about.heading2")}
      </Typography>
      <Typography variant="body1" sx={{ lineHeight: 1.8, mb: 3, color: "text.secondary" }}>
        {t("about.body2")}
      </Typography>
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
        <Button variant="outlined" component={RouterLink} to="/">
          {t("nav.backHome")}
        </Button>
        <Button variant="text" component={RouterLink} to="/privacy">
          {t("footer.privacy")}
        </Button>
      </Box>
    </PageLayout>
  );
}
