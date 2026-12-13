import { useMemo, useState } from "react";
import { Box, Button, Chip, Container, TextField, Typography } from "@mui/material";
import { categoryLabelKey, tools, type ToolCategory } from "../config/tools";
import { useTranslation } from "../i18n/useTranslation";
import ToolCard from "../components/ToolCard";

type CategoryFilter = ToolCategory | "all";

export default function HomePage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((tool) => {
      if (category !== "all" && tool.category !== category) return false;
      if (q === "") return true;
      const haystack =
        `${tool.name} ${tool.nameEn} ${tool.description} ${tool.keywords} ${t(`tool.${tool.id}.name` as never)} ${t(`tool.${tool.id}.description` as never)}`.toLowerCase();
      return q.split(/\s+/).every((word) => haystack.includes(word));
    });
  }, [query, category, t]);

  const chips: { value: CategoryFilter; label: string }[] = [
    { value: "all", label: t("home.allCategories") },
    { value: "pdf", label: t(categoryLabelKey("pdf")) },
    { value: "text", label: t(categoryLabelKey("text")) },
    { value: "calculator", label: t(categoryLabelKey("calculator")) },
    { value: "dev", label: t(categoryLabelKey("dev")) },
  ];

  return (
    <Box>
      {/* Hero */}
      <Box
        sx={(muiTheme) => ({
          borderBottom: `1px solid ${muiTheme.palette.divider}`,
          py: { xs: 5, sm: 8 },
          mb: { xs: 4, sm: 6 },
        })}
      >
        <Container maxWidth="lg">
          <Typography
            variant="overline"
            color="primary"
            sx={{ fontWeight: 700, letterSpacing: "0.22em" }}
          >
            {t("home.eyebrow")}
          </Typography>
          <Typography
            variant="h3"
            component="h1"
            sx={{
              mt: 1,
              mb: 2,
              fontSize: { xs: "2.25rem", sm: "3.25rem" },
              lineHeight: 1.25,
              whiteSpace: "pre-line",
            }}
          >
            {t("home.title")}
          </Typography>
          <Box
            aria-hidden="true"
            sx={{
              width: 56,
              height: 3,
              borderRadius: 2,
              bgcolor: "primary.main",
              mb: 2.5,
            }}
          />
          <Typography
            variant="subtitle1"
            color="text.secondary"
            sx={{ maxWidth: 640, lineHeight: 1.8, mb: 4 }}
          >
            {t("home.subtitle")}
          </Typography>
          <TextField
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("home.searchPlaceholder")}
            label={t("home.searchLabel")}
            fullWidth
            sx={{ maxWidth: 560 }}
            slotProps={{
              input: {
                startAdornment: (
                  <Box component="span" sx={{ display: "inline-flex", mr: 1, color: "text.secondary" }}>
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <circle cx="11" cy="11" r="7" />
                      <path d="M21 21l-4.3-4.3" />
                    </svg>
                  </Box>
                ),
              },
            }}
          />
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 2.5 }}>
            {chips.map((chip) => (
              <Chip
                key={chip.value}
                label={chip.label}
                clickable
                color={category === chip.value ? "primary" : "default"}
                variant={category === chip.value ? "filled" : "outlined"}
                onClick={() => setCategory(chip.value)}
                aria-pressed={category === chip.value}
              />
            ))}
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ pb: { xs: 6, sm: 8 } }}>
        {filtered.length === 0 ? (
          <Box sx={{ textAlign: "center", py: 8 }}>
            <Typography variant="h6" component="h2" sx={{ mb: 1 }}>
              {t("home.noResults")}
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              {t("home.noResultsTip")}
            </Typography>
            <Button
              variant="outlined"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
            >
              {t("home.clearFilters")}
            </Button>
          </Box>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)",
              },
              gap: 2.5,
            }}
          >
            {filtered.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </Box>
        )}
      </Container>
    </Box>
  );
}
