import { PDFDocument } from "pdf-lib";
import type { PDFDocumentProxy } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { locale } from "../config/locale";

export type { PDFDocumentProxy };

/**
 * Parse a page range like "1-3, 5, 8-10" into 0-based page indices.
 * Order is preserved, duplicates are removed.
 * Throws an Error with a zh-Hant message on invalid input.
 */
export function parsePageRange(input: string, totalPages: number): number[] {
  const trimmed = input.trim();
  if (trimmed === "") throw new Error("請輸入頁數範圍，例如：1-3, 5");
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
      throw new Error(`頁數格式唔正確：「${token}」，請用例如 1-3, 5 嘅格式。`);
    }
    if (start > end) {
      throw new Error(`頁數範圍唔正確：「${token}」起始頁大過結束頁。`);
    }
    if (start < 1 || end > totalPages) {
      throw new Error(
        `頁數超出範圍：「${token}」，呢份文件只有 ${totalPages} 頁。`,
      );
    }
    for (let page = start; page <= end; page += 1) {
      const index = page - 1;
      if (!seen.has(index)) {
        seen.add(index);
        indices.push(index);
      }
    }
  }
  if (indices.length === 0) throw new Error("請輸入頁數範圍，例如：1-3, 5");
  return indices;
}

/** Map any thrown error to a friendly zh-Hant message. */
export function toolErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  const name = error instanceof Error ? error.name : "";
  if (
    name === "PasswordException" ||
    /encrypt|password/i.test(message)
  ) {
    return locale.common.encryptedFile;
  }
  // Our own validation errors are already zh-Hant; pass them through.
  if (/[\u4e00-\u9fff]/.test(message)) return message;
  return locale.common.invalidFile;
}

export function assertPdfFile(file: File): void {
  const isPdf =
    file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  if (!isPdf) throw new Error(`「${file.name}」唔係 PDF 檔案。`);
}

/** Load a PDF with pdf-lib (for editing). Throws on encrypted/corrupt files. */
export async function loadPdfDocument(file: File): Promise<PDFDocument> {
  assertPdfFile(file);
  const bytes = await file.arrayBuffer();
  return PDFDocument.load(bytes);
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
  const pdfjs = await loadPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  return pdfjs.getDocument({ data }).promise;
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
        blob ? resolve(blob) : reject(new Error("圖片產生失敗，請再試一次。")),
      type,
      quality,
    );
  });
}
