import { useEffect, useRef, useState } from "react";
import { Box, Button, IconButton, Paper, Typography } from "@mui/material";
import { PDFDocument } from "pdf-lib";
import { baseName, downloadBytes } from "../../../utils/download";
import {
  loadPdfDocument,
  loadPdfJsDocument,
  renderPageToCanvas,
  toLocalizedError,
} from "../../../utils/pdf";
import FileDropzone from "../../../components/FileDropzone";
import ToolPageShell from "../../../components/ToolPageShell";
import { useToolTask } from "../../../hooks/useToolTask";
import { useTranslation } from "../../../i18n/useTranslation";
import { LocalizedError, localizeError } from "../../../i18n/errors";

interface PageItem {
  /** 0-based index in the original document */
  originalIndex: number;
  thumbnail: string | null;
}

function SmallIcon({ d }: { d: string }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

export default function OrganizePdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [loadingThumbs, setLoadingThumbs] = useState(false);
  const { t } = useTranslation();
  // Latest t for the thumbnail effect, so switching language doesn't reload them.
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  });
  const { busy, error, status, setError, run } = useToolTask();

  useEffect(() => {
    const file = files[0];
    if (!file) return;
    let cancelled = false;
    (async () => {
      try {
        const pdf = await loadPdfJsDocument(file);
        const items: PageItem[] = [];
        for (let i = 1; i <= pdf.numPages; i += 1) {
          let thumbnail: string | null = null;
          try {
            const canvas = await renderPageToCanvas(pdf, i, 0.35);
            thumbnail = canvas.toDataURL("image/jpeg", 0.7);
          } catch {
            thumbnail = null;
          }
          items.push({ originalIndex: i - 1, thumbnail });
          if (!cancelled) setPages([...items]);
        }
      } catch (err) {
        if (!cancelled)
          setError(localizeError(toLocalizedError(err), tRef.current));
      } finally {
        if (!cancelled) setLoadingThumbs(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [files, setError]);

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= pages.length) return;
    const next = [...pages];
    [next[index], next[target]] = [next[target], next[index]];
    setPages(next);
  };

  const save = () =>
    run(async () => {
      const file = files[0];
      if (!file) throw new LocalizedError("pdf.error.chooseOne");
      if (pages.length === 0) throw new LocalizedError("pdf.organize.error.keepOne");
      const doc = await loadPdfDocument(file);
      const out = await PDFDocument.create();
      const copied = await out.copyPages(
        doc,
        pages.map((p) => p.originalIndex),
      );
      copied.forEach((page) => out.addPage(page));
      const bytes = await out.save({ useObjectStreams: true });
      downloadBytes(bytes, `${baseName(file.name)}-organized.pdf`);
    });

  return (
    <ToolPageShell
      toolId="organize-pdf"
      error={error}
      status={loadingThumbs ? t("pdf.organize.loadingThumbs") : status}
      wide
    >
      <FileDropzone
        files={files}
        onChange={(next) => {
          setFiles(next);
          setPages([]);
          setLoadingThumbs(next.length > 0);
        }}
        accept="application/pdf,.pdf"
        hint={t("pdf.organize.hint")}
        disabled={busy}
      />
      {pages.length > 0 && (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 3, mb: 2 }}>
            {t("pdf.organize.summary", { count: pages.length })}
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, 1fr)",
                sm: "repeat(3, 1fr)",
                md: "repeat(4, 1fr)",
              },
              gap: 2,
            }}
          >
            {pages.map((page, index) => (
              <Paper
                key={`${page.originalIndex}-${index}`}
                variant="outlined"
                elevation={0}
                sx={{ p: 1.5, borderRadius: 3, textAlign: "center" }}
              >
                {page.thumbnail ? (
                  <Box
                    component="img"
                    src={page.thumbnail}
                    alt={t("pdf.organize.thumbnailAlt", {
                      page: page.originalIndex + 1,
                    })}
                    sx={{
                      width: "100%",
                      height: 160,
                      objectFit: "contain",
                      bgcolor: "background.default",
                      borderRadius: 1,
                    }}
                  />
                ) : (
                  <Box
                    sx={{
                      height: 160,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      bgcolor: "background.default",
                      borderRadius: 1,
                    }}
                  >
                    <Typography variant="h4" color="text.secondary">
                      {page.originalIndex + 1}
                    </Typography>
                  </Box>
                )}
                <Typography variant="body2" sx={{ mt: 1, fontWeight: 600 }}>
                  {t("pdf.organize.newOrder", {
                    index: index + 1,
                    page: page.originalIndex + 1,
                  })}
                </Typography>
                <Box sx={{ display: "flex", justifyContent: "center", gap: 0.5 }}>
                  <IconButton
                    size="small"
                    aria-label={t("pdf.organize.moveUp", {
                      page: page.originalIndex + 1,
                    })}
                    disabled={busy || index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <SmallIcon d="M15 18l-6-6 6-6" />
                  </IconButton>
                  <IconButton
                    size="small"
                    aria-label={t("pdf.organize.moveDown", {
                      page: page.originalIndex + 1,
                    })}
                    disabled={busy || index === pages.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <SmallIcon d="M9 6l6 6-6 6" />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    aria-label={t("pdf.organize.deletePage", {
                      page: page.originalIndex + 1,
                    })}
                    disabled={busy}
                    onClick={() => setPages(pages.filter((_, i) => i !== index))}
                  >
                    <SmallIcon d="M18 6L6 18M6 6l12 12" />
                  </IconButton>
                </Box>
              </Paper>
            ))}
          </Box>
          <Box sx={{ mt: 3 }}>
            <Button
              variant="contained"
              disableElevation
              onClick={save}
              disabled={busy || pages.length === 0}
            >
              {t("pdf.organize.button")}
            </Button>
          </Box>
        </>
      )}
    </ToolPageShell>
  );
}
