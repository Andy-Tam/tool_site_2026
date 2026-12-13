import { Link as RouterLink } from "react-router-dom";
import { Box, Container, Typography } from "@mui/material";
import { locale } from "../config/locale";

const currentYear = new Date().getFullYear();

const footerLinks = [
  { to: "/about", label: locale.footer.about },
  { to: "/contact", label: locale.footer.contact },
  { to: "/privacy", label: locale.footer.privacy },
];

export default function Footer() {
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
              {locale.brand}
              <Box component="span" sx={{ color: "primary.main" }}>
                .
              </Box>{" "}
              {locale.brandSuffix}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {locale.footer.tagline}
            </Typography>
          </Box>
          <Box
            component="nav"
            aria-label="頁尾導覽"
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
          © {currentYear} {locale.brand} {locale.brandSuffix}. All
          rights reserved.
        </Typography>
      </Container>
    </Box>
  );
}
