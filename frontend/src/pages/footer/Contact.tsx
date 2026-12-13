import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";
import PageLayout from "../../components/PageLayout";
import { useTranslation } from "../../i18n/useTranslation";
import { CONTACT_EMAIL } from "../../config/site";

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
      <Typography variant="body1" sx={{ mb: 3, fontWeight: 600 }}>
        {CONTACT_EMAIL}
      </Typography>
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
        <Button
          variant="contained"
          disableElevation
          component="a"
          href={`mailto:${CONTACT_EMAIL}`}
        >
          {t("contact.emailButton")}
        </Button>
        <Button variant="outlined" component={RouterLink} to="/">
          {t("nav.backHome")}
        </Button>
      </Box>
    </PageLayout>
  );
}
