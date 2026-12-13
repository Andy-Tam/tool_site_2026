import { useMemo, useState } from "react";
import { createTheme, IconButton } from "@mui/material";
import { useTranslation } from "../i18n/useTranslation";

const THEME_STORAGE_KEY = "pageTheme";

type Theme = "light" | "dark";

const SERIF_FONT =
  '"Noto Serif TC", "Songti TC", "PMingLiU", Georgia, serif';
const SANS_FONT =
  '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

/**
 * ANTRATA design direction: warm editorial.
 * A paper-like background, ink-coloured text, serif display headings and a
 * single muted violet accent (kept from the previous palette) so technical
 * articles, learning notes and life essays all sit comfortably together.
 */
function initialMode(): Theme {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

export const useCustomTheme = () => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<Theme>(initialMode);

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary:
            mode === "dark"
              ? { main: "#b79cff", contrastText: "#1b1430" }
              : { main: "#5f439e", contrastText: "#ffffff" },
          ...(mode === "dark"
            ? {
                background: { default: "#14161c", paper: "#1c1f27" },
                text: { primary: "#f2f0ea", secondary: "#a8adb8" },
                divider: "rgba(242, 240, 234, 0.12)",
              }
            : {
                background: { default: "#faf7f1", paper: "#fffdf8" },
                text: { primary: "#211d18", secondary: "#6b6257" },
                divider: "rgba(33, 29, 24, 0.12)",
              }),
        },
        shape: { borderRadius: 12 },
        typography: {
          fontFamily: SANS_FONT,
          h1: { fontFamily: SERIF_FONT, fontWeight: 700, lineHeight: 1.25 },
          h2: { fontFamily: SERIF_FONT, fontWeight: 700, lineHeight: 1.3 },
          h3: { fontFamily: SERIF_FONT, fontWeight: 700, lineHeight: 1.35 },
          h4: { fontFamily: SERIF_FONT, fontWeight: 700, lineHeight: 1.35 },
          h5: { fontFamily: SERIF_FONT, fontWeight: 700, lineHeight: 1.4 },
          h6: { fontWeight: 700, lineHeight: 1.4 },
          body1: { lineHeight: 1.8 },
          body2: { lineHeight: 1.7 },
          button: { textTransform: "none", fontWeight: 600 },
        },
        components: {
          MuiCssBaseline: {
            styleOverrides: {
              "::selection": {
                backgroundColor:
                  mode === "dark"
                    ? "rgba(183, 156, 255, 0.35)"
                    : "rgba(95, 67, 158, 0.22)",
              },
              ":focus-visible": {
                outline: `2px solid ${mode === "dark" ? "#b79cff" : "#5f439e"}`,
                outlineOffset: 2,
              },
            },
          },
          MuiButton: {
            styleOverrides: {
              root: { borderRadius: 999, boxShadow: "none" },
            },
          },
          MuiChip: {
            styleOverrides: {
              root: { fontWeight: 600 },
            },
          },
          MuiPaper: {
            styleOverrides: {
              outlined: {
                borderColor:
                  mode === "dark"
                    ? "rgba(242, 240, 234, 0.12)"
                    : "rgba(33, 29, 24, 0.12)",
              },
            },
          },
          MuiCard: {
            styleOverrides: {
              root: {
                backgroundImage: "none",
              },
            },
          },
        },
      }),
    [mode],
  );

  const onSwitchTheme = () => {
    const newMode = mode === "light" ? "dark" : "light";
    setMode(newMode);
    localStorage.setItem(THEME_STORAGE_KEY, newMode);
  };

  const toggleLabel =
    mode === "light"
      ? t("theme.toDark")
      : t("theme.toLight");

  const IconButtonComponent = () => (
    <IconButton
      onClick={onSwitchTheme}
      color="inherit"
      title={toggleLabel}
      aria-label={toggleLabel}
    >
      {mode === "light" ? (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      ) : (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      )}
    </IconButton>
  );

  return { IconButtonComponent, theme, mode };
};
