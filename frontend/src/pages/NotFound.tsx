import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Container, Typography } from "@mui/material";
import { useTranslation } from "../i18n/useTranslation";

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <Container maxWidth="sm" sx={{ py: { xs: 8, sm: 12 }, textAlign: "center" }}>
      <Typography
        variant="overline"
        color="primary"
        sx={{ fontWeight: 700, letterSpacing: "0.22em" }}
      >
        404
      </Typography>
      <Typography variant="h4" component="h1" sx={{ mt: 1, mb: 2 }}>
        {t("notFound.title")}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        {t("notFound.body")}
      </Typography>
      <Box>
        <Button variant="contained" disableElevation component={RouterLink} to="/">
          {t("nav.backHome")}
        </Button>
      </Box>
    </Container>
  );
}
