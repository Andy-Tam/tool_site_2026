import { Link as RouterLink, useLocation } from "react-router-dom";
import { AppBar, Box, Button, Container, Toolbar, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { locale } from "../config/locale";

const navLinks = [
  { to: "/", label: locale.nav.home },
  { to: "/about", label: locale.nav.about },
];

interface HeaderProps {
  themeToggle: React.ReactNode;
}

export default function Header({ themeToggle }: HeaderProps) {
  const { pathname } = useLocation();
  const isActive = (to: string) =>
    to === "/" ? pathname === "/" || pathname.startsWith("/tools") : pathname.startsWith(to);

  return (
    <AppBar
      position="sticky"
      color="default"
      elevation={0}
      sx={(muiTheme) => ({
        bgcolor: alpha(muiTheme.palette.background.paper, 0.88),
        backdropFilter: "blur(10px)",
        color: "text.primary",
        borderBottom: `1px solid ${muiTheme.palette.divider}`,
      })}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ justifyContent: "space-between", gap: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
            <Typography
              variant="h6"
              component={RouterLink}
              to="/"
              sx={{
                fontWeight: 800,
                letterSpacing: "0.14em",
                textDecoration: "none",
                color: "inherit",
                whiteSpace: "nowrap",
              }}
            >
              {locale.brand}
              <Box component="span" sx={{ color: "primary.main" }}>
                .
              </Box>{" "}
              <Box component="span" sx={{ letterSpacing: "0.05em" }}>
                {locale.brandSuffix}
              </Box>
            </Typography>
            <Box component="nav" aria-label="主導覽" sx={{ display: "flex", gap: { xs: 0, sm: 1 } }}>
              {navLinks.map((link) => (
                <Button
                  key={link.to}
                  color="inherit"
                  component={RouterLink}
                  to={link.to}
                  aria-current={isActive(link.to) ? "page" : undefined}
                  sx={
                    isActive(link.to)
                      ? { color: "primary.main", fontWeight: 700 }
                      : undefined
                  }
                >
                  {link.label}
                </Button>
              ))}
            </Box>
          </Box>
          {themeToggle}
        </Toolbar>
      </Container>
    </AppBar>
  );
}
