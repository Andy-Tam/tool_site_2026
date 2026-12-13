import { Link as RouterLink } from "react-router-dom";
import { Box, Card, CardActionArea, Chip, Typography } from "@mui/material";
import {
  categoryLabelKey,
  toolDescriptionKey,
  toolNameKey,
  type ToolInfo,
} from "../config/tools";
import { useTranslation } from "../i18n/useTranslation";
import type { MessageKey } from "../i18n/dictionaries";

/** Simple stroke icons (24x24) keyed by the registry's icon name. */
const ICON_PATHS: Record<string, string[]> = {
  merge: ["M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3", "M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3", "M12 8v8", "M9 13l3 3 3-3"],
  split: ["M12 3v18", "M8 7H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h3", "M16 7h3a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-3"],
  compress: ["M8 3v3a2 2 0 0 1-2 2H3", "M21 8h-3a2 2 0 0 1-2-2V3", "M3 16h3a2 2 0 0 1 2 2v3", "M16 21v-3a2 2 0 0 1 2-2h3"],
  rotate: ["M21 12a9 9 0 1 1-2.64-6.36", "M21 3v6h-6"],
  organize: ["M4 6h16", "M4 12h16", "M4 18h10"],
  image: ["M4 5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z", "M4 16l5-5 3 3 3-3 5 5", "M9 9h.01"],
  images: ["M8 8h12v12H8z", "M4 16V5a1 1 0 0 1 1-1h11", "M11 15l2-2 2 2"],
  text: ["M5 4h14", "M12 4v16", "M9 20h6"],
  word: ["M6 3h8l4 4v14H6z", "M14 3v4h4", "M9 12h6", "M9 16h6"],
  numbers: ["M9 4L7 20", "M17 4l-2 16", "M4 9h17", "M3 15h17"],
  watermark: ["M12 3l7 7-9 9H3v-7z", "M14 6l4 4"],
  counter: ["M5 6h14", "M5 12h14", "M5 18h8"],
  units: ["M4 7h13", "M13 3l4 4-4 4", "M20 17H7", "M11 13l-4 4 4 4"],
  qr: ["M4 4h6v6H4z", "M14 4h6v6h-6z", "M4 14h6v6H4z", "M14 14h3v3h-3z", "M20 17v3h-3", "M7 7h.01", "M17 7h.01", "M7 17h.01"],
  base64: ["M8 6l-5 6 5 6", "M16 6l5 6-5 6", "M13 4l-2 16"],
  url: ["M10 14a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71", "M14 10a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"],
  json: ["M8 3c-2 0-3 1-3 3v4c0 1-.5 2-2 2 1.5 0 2 1 2 2v4c0 2 1 3 3 3", "M16 3c2 0 3 1 3 3v4c0 1 .5 2 2 2-1.5 0-2 1-2 2v4c0 2-1 3-3 3"],
};

export function ToolIcon({ name, size = 26 }: { name: string; size?: number }) {
  const paths = ICON_PATHS[name] ?? ICON_PATHS.text;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

export default function ToolCard({ tool }: { tool: ToolInfo }) {
  const { t, language } = useTranslation();
  return (
    <Card
      variant="outlined"
      sx={{
        height: "100%",
        borderRadius: 3,
        transition: "border-color 0.15s ease, transform 0.15s ease",
        "&:hover": { borderColor: "primary.main", transform: "translateY(-2px)" },
      }}
    >
      <CardActionArea
        component={RouterLink}
        to={tool.path}
        sx={{ height: "100%", p: 3, display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "flex-start", gap: 1.5 }}
      >
        <Box
          sx={(muiTheme) => ({
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 48,
            height: 48,
            borderRadius: 2,
            color: "primary.main",
            bgcolor:
              muiTheme.palette.mode === "dark"
                ? "rgba(183, 156, 255, 0.14)"
                : "rgba(95, 67, 158, 0.10)",
          })}
        >
          <ToolIcon name={tool.icon} />
        </Box>
        <Box>
          <Typography variant="h6" component="h2" sx={{ lineHeight: 1.4 }}>
            {t(toolNameKey(tool) as MessageKey)}
            {language !== "en" && (
              <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                {tool.nameEn}
              </Typography>
            )}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {t(toolDescriptionKey(tool) as MessageKey)}
          </Typography>
        </Box>
        <Chip label={t(categoryLabelKey(tool.category))} size="small" variant="outlined" sx={{ mt: "auto" }} />
      </CardActionArea>
    </Card>
  );
}
