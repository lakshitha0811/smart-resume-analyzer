import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';

// Bundle-friendly worker setup for Vite + GitHub Pages
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

export interface ParsedDocument {
  text: string;
  fileName: string;
  fileType: 'pdf' | 'docx' | 'txt';
  pageCount?: number;
}

interface PdfTextItem {
  str?: string;
  transform?: number[];
  hasEOL?: boolean;
}

export async function parseResumeFile(file: File): Promise<ParsedDocument> {
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.txt') || lower.endsWith('.md')) {
    const text = await file.text();
    return {
      text: normalizeExtractedText(text),
      fileName: file.name,
      fileType: 'txt',
    };
  }

  if (lower.endsWith('.docx')) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return {
      text: normalizeExtractedText(result.value),
      fileName: file.name,
      fileType: 'docx',
    };
  }

  if (lower.endsWith('.pdf')) {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    const pages: string[] = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const lines = reconstructLines(textContent.items as PdfTextItem[]);
      pages.push(lines.join('\n'));
    }

    return {
      text: normalizeExtractedText(pages.join('\n\n')),
      fileName: file.name,
      fileType: 'pdf',
      pageCount: pdf.numPages,
    };
  }

  throw new Error('Unsupported file format. Please upload a .pdf, .docx, .txt, or .md resume.');
}

function reconstructLines(items: PdfTextItem[]): string[] {
  const lines: string[] = [];
  let currentLine = '';
  let lastY: number | null = null;

  for (const item of items) {
    const str = item.str ?? '';
    const y = Array.isArray(item.transform) ? item.transform[5] : null;

    if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
      if (currentLine.trim()) {
        lines.push(currentLine.trim());
      }
      currentLine = str;
    } else {
      const needsSpace =
        currentLine.length > 0 &&
        !currentLine.endsWith(' ') &&
        str.length > 0 &&
        !str.startsWith(' ');
      currentLine += (needsSpace ? ' ' : '') + str;
    }

    if (item.hasEOL && currentLine.trim()) {
      lines.push(currentLine.trim());
      currentLine = '';
      lastY = null;
      continue;
    }

    if (y !== null) {
      lastY = y;
    }
  }

  if (currentLine.trim()) {
    lines.push(currentLine.trim());
  }

  return lines;
}

export function normalizeExtractedText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
