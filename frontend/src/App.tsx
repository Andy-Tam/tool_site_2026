import { Suspense } from "react";
import { BrowserRouter } from "react-router-dom";
import { Box, CircularProgress, CssBaseline } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import Router from "./config/routes";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { useCustomTheme } from "./hooks/useTheme";
import LanguageProvider from "./i18n/LanguageProvider";
import { useTranslation } from "./i18n/useTranslation";

function AppShell() {
  const { theme, IconButtonComponent } = useCustomTheme();
  const { t } = useTranslation();

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Box
          sx={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            bgcolor: "background.default",
            color: "text.primary",
          }}
        >
          <Header themeToggle={<IconButtonComponent />} />
          <Box component="main" sx={{ flex: 1 }}>
            <Suspense
              fallback={
                <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
                  <CircularProgress aria-label={t("common.loading")} />
                </Box>
              }
            >
              <Router />
            </Suspense>
          </Box>
          <Footer />
        </Box>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppShell />
    </LanguageProvider>
  );
}
