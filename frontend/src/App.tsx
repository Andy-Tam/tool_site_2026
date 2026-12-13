import { Suspense } from "react";
import { BrowserRouter } from "react-router-dom";
import { Box, CircularProgress, CssBaseline } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import Router from "./config/routes";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { useCustomTheme } from "./hooks/useTheme";

export default function App() {
  const { theme, IconButtonComponent } = useCustomTheme();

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
                  <CircularProgress aria-label="載入中" />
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
