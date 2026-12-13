import { Link as RouterLink } from "react-router-dom";
import { Box, Container, Typography } from "@mui/material";
import { useTranslation } from "../i18n/useTranslation";

const currentYear = new Date().getFullYear();

export default function Footer() {
  const { t } = useTranslation();
  const footerLinks = [
    { to: "/about", label: t("footer.about") },
    { to: "/contact", label: t("footer.contact") },
    { to: "/privacy", label: t("footer.privacy") },
  ];
  return (
    <Box
      component="footer"
      sx={(muiTheme) => ({
        py: 5,
        mt: "auto",
        borderTop: `1px solid ${muiTheme.palette.divider}`,
        bgcolor: "background.paper",
      })}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            gap: 3,
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: "0.14em" }}>
              ANTRATA
              <Box component="span" sx={{ color: "primary.main" }}>
                .
              </Box>{" "}
              {t("site.suffix")}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t("footer.tagline")}
            </Typography>
          </Box>
          <Box
            component="nav"
            aria-label={t("nav.footerNav")}
            sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}
          >
            {footerLinks.map((link) => (
              <Typography
                key={link.to}
                component={RouterLink}
                to={link.to}
                sx={{
                  color: "text.secondary",
                  textDecoration: "none",
                  fontSize: "0.875rem",
                  "&:hover": { color: "primary.main" },
                }}
              >
                {link.label}
              </Typography>
            ))}
          </Box>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 4 }}>
          © {currentYear} {t("site.name")}. {t("common.allRightsReserved")}
        </Typography>
      </Container>
    </Box>
  );
}
