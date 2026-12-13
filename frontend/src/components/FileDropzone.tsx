import { useRef, useState } from "react";
import { Box, Button, IconButton, List, ListItem, ListItemText, Typography } from "@mui/material";
import { useTranslation } from "../i18n/useTranslation";
import { formatBytes } from "../utils/download";

interface FileDropzoneProps {
  files: File[];
  onChange: (files: File[]) => void;
  /** e.g. "application/pdf,.pdf" or "image/*" */
  accept: string;
  multiple?: boolean;
  /** Show up/down reorder buttons in the file list. */
  reorderable?: boolean;
  hint?: string;
  disabled?: boolean;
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

export default function FileDropzone({
  files,
  onChange,
  accept,
  multiple = false,
  reorderable = false,
  hint,
  disabled = false,
}: FileDropzoneProps) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const addFiles = (incoming: FileList | File[]) => {
    const list = Array.from(incoming);
    if (list.length === 0) return;
    onChange(multiple ? [...files, ...list] : [list[0]]);
  };

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= files.length) return;
    const next = [...files];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <Box>
      <Box
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label={t("common.dropHint")}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled) addFiles(e.dataTransfer.files);
        }}
        sx={(muiTheme) => ({
          border: `2px dashed ${dragging ? muiTheme.palette.primary.main : muiTheme.palette.divider}`,
          borderRadius: 3,
          p: { xs: 3, sm: 4 },
          textAlign: "center",
          cursor: disabled ? "default" : "pointer",
          opacity: disabled ? 0.6 : 1,
          bgcolor: dragging
            ? muiTheme.palette.mode === "dark"
              ? "rgba(183, 156, 255, 0.10)"
              : "rgba(95, 67, 158, 0.06)"
            : "transparent",
          transition: "border-color 0.15s ease, background-color 0.15s ease",
          "&:hover": disabled ? undefined : { borderColor: "primary.main" },
        })}
      >
        <Box sx={{ color: "primary.main", display: "flex", justifyContent: "center", mb: 1 }}>
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 16V4" />
            <path d="M6 10l6-6 6 6" />
            <path d="M4 20h16" />
          </svg>
        </Box>
        <Typography variant="body1" sx={{ fontWeight: 600 }}>
          {t("common.dropHint")}
        </Typography>
        {hint && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {hint}
          </Typography>
        )}
        <Button variant="outlined" size="small" sx={{ mt: 2 }} disabled={disabled} tabIndex={-1}>
          {t("common.chooseFiles")}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          hidden
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </Box>

      {files.length > 0 && (
        <List dense sx={{ mt: 1 }}>
          {files.map((file, index) => (
            <ListItem
              key={`${file.name}-${file.size}-${index}`}
              sx={(muiTheme) => ({
                border: `1px solid ${muiTheme.palette.divider}`,
                borderRadius: 2,
                mb: 1,
                bgcolor: "background.default",
              })}
              secondaryAction={
                <Box sx={{ display: "flex", gap: 0.5 }}>
                  {reorderable && (
                    <>
                      <IconButton
                        size="small"
                        aria-label={`${t("common.moveUp")} ${file.name}`}
                        disabled={disabled || index === 0}
                        onClick={() => move(index, -1)}
                      >
                        <SmallIcon d="M12 19V5M5 12l7-7 7 7" />
                      </IconButton>
                      <IconButton
                        size="small"
                        aria-label={`${t("common.moveDown")} ${file.name}`}
                        disabled={disabled || index === files.length - 1}
                        onClick={() => move(index, 1)}
                      >
                        <SmallIcon d="M12 5v14M19 12l-7 7-7-7" />
                      </IconButton>
                    </>
                  )}
                  <IconButton
                    size="small"
                    aria-label={`${t("common.remove")} ${file.name}`}
                    disabled={disabled}
                    onClick={() => onChange(files.filter((_, i) => i !== index))}
                  >
                    <SmallIcon d="M18 6L6 18M6 6l12 12" />
                  </IconButton>
                </Box>
              }
            >
              <ListItemText
                primary={file.name}
                secondary={formatBytes(file.size)}
                slotProps={{
                  primary: {
                    sx: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", pr: reorderable ? 14 : 5 },
                  },
                }}
              />
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  );
}
