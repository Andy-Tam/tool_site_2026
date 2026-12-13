import type { ElementType, ReactNode } from "react";
import {
  Box,
  Container,
  Paper,
  Typography,
  type ContainerProps,
  type SxProps,
  type Theme,
} from "@mui/material";

export interface PageLayoutProps {
  /** Page heading, rendered as the page's single h1. */
  title: ReactNode;
  /** Optional line under the accent rule (intro text, article meta, ...). */
  subtitle?: ReactNode;
  /** Page content. */
  children: ReactNode;
  /**
   * Container width for the header (and content, when contained).
   * A number is treated as a pixel max-width (e.g. a 760px reading column).
   */
  maxWidth?: ContainerProps["maxWidth"] | number;
  /** Hide the accent rule under the title (e.g. editorial article pages). */
  hideAccent?: boolean;
  /** Bottom margin of the header block, in spacing units. */
  headerMb?: number | { xs: number; sm: number };
  /** Optional element rendered above the title (e.g. a back button). */
  topAction?: ReactNode;
  /** Optional element rendered at the right of the title row (e.g. a menu). */
  actions?: ReactNode;
  /** Optional element rendered below the subtitle (e.g. category/tag chips). */
  headerExtra?: ReactNode;
  /**
   * When true (default), children render inside the same Container as the
   * header. Set false when the content manages its own containers
   * (e.g. ArticleList).
   */
  contained?: boolean;
  /** Wrap the content in an outlined Paper card. */
  paper?: boolean;
  /** Semantic element for the whole page wrapper (e.g. "article"). */
  component?: ElementType;
  /** Semantic element for the content wrapper. */
  contentComponent?: ElementType;
  /** Extra sx merged into the content wrapper. */
  contentSx?: SxProps<Theme>;
  /** Larger title for article detail pages. */
  titleSize?: "default" | "large";
}

/**
 * Common page structure extracted from ArticlesPage:
 * page title (h1) + accent rule + subtitle + content, inside a Box.
 */
export default function PageLayout({
  title,
  subtitle,
  children,
  maxWidth = "md",
  hideAccent = false,
  headerMb,
  topAction,
  actions,
  headerExtra,
  contained = true,
  paper = false,
  component,
  contentComponent,
  contentSx,
  titleSize = "default",
}: PageLayoutProps) {
  const header = (
    <>
      {topAction && <Box sx={{ mb: 3 }}>{topAction}</Box>}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 2,
        }}
      >
        <Typography
          variant="h4"
          component="h1"
          sx={{
            fontSize:
              titleSize === "large"
                ? { xs: "1.75rem", sm: "2.5rem" }
                : { xs: "1.75rem", sm: "2.25rem" },
            mb: 1.5,
            overflowWrap: "anywhere",
          }}
        >
          {title}
        </Typography>
        {actions && <Box sx={{ flexShrink: 0 }}>{actions}</Box>}
      </Box>
      {!hideAccent && (
        <Box
          aria-hidden="true"
          sx={{
            width: 56,
            height: 3,
            borderRadius: 2,
            bgcolor: "primary.main",
            mb: 2,
          }}
        />
      )}
      {subtitle && (
        <Typography
          variant="subtitle1"
          color="text.secondary"
          sx={{ lineHeight: 1.8 }}
        >
          {subtitle}
        </Typography>
      )}
      {headerExtra}
    </>
  );

  const Wrapper: ElementType = component ?? "div";
  const ContentWrapper: ElementType = contentComponent ?? "div";

  const content = paper ? (
    <Paper
      component={ContentWrapper}
      elevation={0}
      variant="outlined"
      sx={[
        { p: { xs: 3, sm: 4 }, borderRadius: 3 },
        ...(contentSx
          ? Array.isArray(contentSx)
            ? contentSx
            : [contentSx]
          : []),
      ]}
    >
      {children}
    </Paper>
  ) : contentComponent ? (
    <Box component={ContentWrapper} sx={contentSx}>
      {children}
    </Box>
  ) : (
    children
  );

  const containerMaxWidth =
    typeof maxWidth === "number" ? false : maxWidth;
  const containerWidthSx =
    typeof maxWidth === "number" ? { maxWidth } : undefined;

  if (!contained) {
    return (
      <Box component={Wrapper}>
        <Container
          maxWidth={containerMaxWidth}
          sx={{
            ...containerWidthSx,
            pt: { xs: 5, sm: 7 },
            mb: headerMb ?? { xs: 4, sm: 5 },
          }}
        >
          {header}
        </Container>
        {content}
      </Box>
    );
  }

  return (
    <Box component={Wrapper}>
      <Container
        maxWidth={containerMaxWidth}
        sx={{
          ...containerWidthSx,
          pt: { xs: 5, sm: 7 },
          pb: { xs: 5, sm: 7 },
        }}
      >
        <Box sx={{ mb: headerMb ?? { xs: 4, sm: 5 } }}>{header}</Box>
        {content}
      </Container>
    </Box>
  );
}
