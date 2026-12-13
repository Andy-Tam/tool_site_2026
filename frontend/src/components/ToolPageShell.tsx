import type { ReactNode } from "react";
import { Link as RouterLink } from "react-router-dom";
import { Alert, Box, Button, CircularProgress, Typography } from "@mui/material";
import { findTool, toolDescriptionKey, toolNameKey } from "../config/tools";
import { useTranslation } from "../i18n/useTranslation";
import type { MessageKey } from "../i18n/dictionaries";
import PageLayout from "./PageLayout";
import { ToolIcon } from "./ToolCard";

interface ToolPageShellProps {
  toolId: string;
  children: ReactNode;
  error?: string | null;
  status?: string | null;
  /** Wider container (e.g. organize pages with thumbnails). */
  wide?: boolean;
}

/** Common frame for every tool page: back link, title, privacy note, feedback. */
export default function ToolPageShell({
  toolId,
  children,
  error,
  status,
  wide = false,
}: ToolPageShellProps) {
  const { t, language } = useTranslation();
  const tool = findTool(toolId);
  return (
    <PageLayout
      title={
        <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 1.5 }}>
          <Box component="span" sx={{ color: "primary.main", display: "inline-flex" }}>
            <ToolIcon name={tool.icon} size={32} />
          </Box>
          {t(toolNameKey(tool) as MessageKey)}
          {language !== "en" && (
            <Typography component="span" variant="subtitle1" color="text.secondary">
              {tool.nameEn}
            </Typography>
          )}
        </Box>
      }
      subtitle={t(toolDescriptionKey(tool) as MessageKey)}
      maxWidth={wide ? "lg" : "md"}
      topAction={
        <Button
          component={RouterLink}
          to="/"
          variant="outlined"
          size="small"
          color="inherit"
          sx={{ borderRadius: 999 }}
        >
          {t("nav.backToTools")}
        </Button>
      }
      paper
    >
      <Alert severity="success" variant="outlined" sx={{ mb: 3 }}>
        {t("common.privacyNote")}
      </Alert>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      {status && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }} role="status">
          <CircularProgress size={20} />
          <Typography variant="body2" color="text.secondary">
            {status}
          </Typography>
        </Box>
      )}
      {children}
    </PageLayout>
  );
}
