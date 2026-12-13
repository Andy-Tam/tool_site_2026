import { PDFDocument } from "pdf-lib";
import type { PDFDocumentProxy } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { LocalizedError } from "../i18n/errors";

export type { PDFDocumentProxy };

/**
 * Parse a page range like "1-3, 5, 8-10" into 0-based page indices.
 * Order is preserved, duplicates are removed.
 * Throws a LocalizedError on invalid input.
 */
export function parsePageRange(input: string, totalPages: number): number[] {
  const trimmed = input.trim();
  if (trimmed === "") throw new LocalizedError("pdf.error.rangeEmpty");
  const indices: number[] = [];
  const seen = new Set<number>();
  for (const part of trimmed.split(",")) {
    const token = part.trim();
    if (token === "") continue;
    const range = token.match(/^(\d+)\s*[-–—]\s*(\d+)$/);
    const single = token.match(/^(\d+)$/);
    let start: number;
    let end: number;
    if (range) {
      start = Number(range[1]);
      end = Number(range[2]);
    } else if (single) {
      start = end = Number(single[1]);
    } else {
      throw new LocalizedError("pdf.error.rangeFormat", { token });
    }
    if (start > end) {
      throw new LocalizedError("pdf.error.rangeReversed", { token });
    }
    if (start < 1 || end > totalPages) {
      throw new LocalizedError("pdf.error.rangeOutOfBounds", {
        token,
        total: totalPages,
      });
    }
    for (let page = start; page <= end; page += 1) {
      const index = page - 1;
      if (!seen.has(index)) {
        seen.add(index);
        indices.push(index);
      }
    }
  }
  if (indices.length === 0) throw new LocalizedError("pdf.error.rangeEmpty");
  return indices;
}

/**
 * Map any thrown error to a LocalizedError: our own validation errors pass
 * through, password-protected PDFs get the encrypted-file message, and
 * anything else (corrupt / unsupported files) the invalid-file message.
 * Localize at the UI layer with localizeError().
 */
export function toLocalizedError(error: unknown): LocalizedError {
  if (error instanceof LocalizedError) return error;
  const message = error instanceof Error ? error.message : String(error);
  const name = error instanceof Error ? error.name : "";
  if (name === "PasswordException" || /encrypt|password/i.test(message)) {
    return new LocalizedError("common.encryptedFile");
  }
  return new LocalizedError("common.invalidFile");
}

export function assertPdfFile(file: File): void {
  const isPdf =
    file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  if (!isPdf) throw new LocalizedError("pdf.error.notPdf", { name: file.name });
}

/** Load a PDF with pdf-lib (for editing). Throws a LocalizedError on encrypted/corrupt files. */
export async function loadPdfDocument(file: File): Promise<PDFDocument> {
  assertPdfFile(file);
  try {
    const bytes = await file.arrayBuffer();
    return await PDFDocument.load(bytes);
  } catch (err) {
    throw toLocalizedError(err);
  }
}

let pdfJsPromise: Promise<typeof import("pdfjs-dist")> | null = null;

function loadPdfJs(): Promise<typeof import("pdfjs-dist")> {
  if (!pdfJsPromise) {
    pdfJsPromise = import("pdfjs-dist").then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
      return pdfjs;
    });
  }
  return pdfJsPromise;
}

/** Load a PDF with pdf.js (for rendering / text extraction). */
export async function loadPdfJsDocument(
  file: File,
): Promise<PDFDocumentProxy> {
  assertPdfFile(file);
  try {
    const pdfjs = await loadPdfJs();
    const data = new Uint8Array(await file.arrayBuffer());
    return await pdfjs.getDocument({ data }).promise;
  } catch (err) {
    throw toLocalizedError(err);
  }
}

/** Extract text per page. Returns one string per page. */
export async function extractPdfText(
  file: File,
  onProgress?: (page: number, total: number) => void,
): Promise<string[]> {
  const pdf = await loadPdfJsDocument(file);
  const pages: string[] = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    onProgress?.(pageNumber, pdf.numPages);
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    let text = "";
    for (const item of content.items) {
      if (!("str" in item)) continue;
      text += item.str;
      text += item.hasEOL ? "\n" : " ";
    }
    pages.push(
      text
        .split("\n")
        .map((line) => line.replace(/[ \t]+/g, " ").trim())
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim(),
    );
    page.cleanup();
  }
  return pages;
}

/** Render one page (1-based) to a canvas at the given scale. */
export async function renderPageToCanvas(
  pdf: PDFDocumentProxy,
  pageNumber: number,
  scale: number,
): Promise<HTMLCanvasElement> {
  const page = await pdf.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  await page.render({ canvas, viewport }).promise;
  page.cleanup();
  return canvas;
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: "image/png" | "image/jpeg",
  quality = 0.92,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new LocalizedError("pdf.error.imageFailed")),
      type,
      quality,
    );
  });
}
