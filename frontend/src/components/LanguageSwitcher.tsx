import { useState } from "react";
import { Box, Button, Menu, MenuItem } from "@mui/material";
import { useTranslation } from "../i18n/useTranslation";
import type { Language } from "../i18n/language";
import { LANGUAGES } from "../i18n/language";

/** Globe language switcher for the header's top-right corner. */
export default function LanguageSwitcher() {
  const { language, setLanguage, t } = useTranslation();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const current = LANGUAGES.find((l) => l.value === language) ?? LANGUAGES[1];

  const choose = (next: Language) => {
    setLanguage(next);
    setAnchorEl(null);
  };

  return (
    <>
      <Button
        color="inherit"
        onClick={(e) => setAnchorEl(e.currentTarget)}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchorEl)}
        aria-label={`${t("language.switch")} — ${t("language.current", { language: current.label })}`}
        title={t("language.switch")}
        sx={{ minWidth: 0, px: 1, gap: 0.75 }}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
        <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
          {current.label}
        </Box>
        <Box component="span" sx={{ display: { xs: "inline", sm: "none" } }}>
          {current.shortLabel}
        </Box>
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        {LANGUAGES.map((option) => (
          <MenuItem
            key={option.value}
            selected={option.value === language}
            onClick={() => choose(option.value)}
            aria-current={option.value === language ? "true" : undefined}
            sx={{ gap: 1.5, minWidth: 180 }}
          >
            <Box component="span" sx={{ width: 18, color: "primary.main" }} aria-hidden="true">
              {option.value === language ? "✓" : ""}
            </Box>
            {option.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
