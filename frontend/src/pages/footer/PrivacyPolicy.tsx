import { Box, Typography } from "@mui/material";
import PageLayout from "../../components/PageLayout";
import { useTranslation } from "../../i18n/useTranslation";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h5" component="h2" sx={{ mb: 1.5 }}>
        {title}
      </Typography>
      <Typography variant="body1" sx={{ lineHeight: 1.8, color: "text.secondary" }}>
        {children}
      </Typography>
    </Box>
  );
}

export default function PrivacyPolicy() {
  const { t } = useTranslation();
  return (
    <PageLayout
      title={t("footer.privacy")}
      subtitle={t("privacy.lastUpdated")}
      paper
    >
      <Section title={t("privacy.files.heading")}>
        {t("privacy.files.body")}
      </Section>
      <Section title={t("privacy.account.heading")}>
        {t("privacy.account.body")}
      </Section>
      <Section title={t("privacy.cookies.heading")}>
        {t("privacy.cookies.body")}
      </Section>
      <Section title={t("privacy.analytics.heading")}>
        {t("privacy.analytics.body")}
      </Section>

      <Section title={t("privacy.support.heading")}>
        {t("privacy.support.body")}
      </Section>
      <Section title={t("privacy.changes.heading")}>
        {t("privacy.changes.body")}
      </Section>
    </PageLayout>
  );
}
