import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ExtractedCvFileResult {
  text: string;
  fullName: string;
  city: string;
  country: string;
}

const HEADER_SKIP_WORDS =
  /\b(curriculum vitae|resume|cv|profile|summary|contact|email|phone|mobile|tel|address|linkedin|github|portfolio|page \d+)\b/i;

const KNOWN_COUNTRIES = [
  'United Arab Emirates',
  'UAE',
  'Saudi Arabia',
  'Kingdom of Saudi Arabia',
  'KSA',
  'Qatar',
  'Kuwait',
  'Oman',
  'Bahrain',
  'Jordan',
  'Egypt',
  'Lebanon',
  'Germany',
  'France',
  'Netherlands',
  'Belgium',
  'Luxembourg',
  'Austria',
  'Switzerland',
  'Spain',
  'Italy',
  'Portugal',
  'Poland',
  'Sweden',
  'Denmark',
  'Norway',
  'Finland',
  'Ireland',
  'United Kingdom',
  'UK',
  'United States',
  'USA',
  'Canada',
  'Australia',
  'Turkey',
  'Greece',
  'Czech Republic',
  'Romania',
  'Hungary',
  'India',
  'Pakistan',
  'Philippines',
];

function extractApplicantHeaderFromText(rawText: string): {
  fullName: string;
  city: string;
  country: string;
} {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .slice(0, 16);

  let fullName = '';
  let city = '';
  let country = '';

  for (const line of lines) {
    if (
      !fullName &&
      !line.includes('@') &&
      !line.includes('http') &&
      !line.includes('www.') &&
      !/\d{3,}/.test(line) &&
      !HEADER_SKIP_WORDS.test(line)
    ) {
      const words = line.split(' ').filter(Boolean);
      if (words.length >= 2 && words.length <= 5 && line.length <= 48) {
        fullName = line;
        continue;
      }
    }

    if (!city && !country) {
      const cleaned = line
        .replace(/^(?:address|location|residence|city)\s*:\s*/i, '')
        .trim();

      for (const knownCountry of KNOWN_COUNTRIES) {
        const countryRegex = new RegExp(`\\b${knownCountry.replace(/\./g, '\\.')}\\b`, 'i');
        if (countryRegex.test(cleaned)) {
          country = knownCountry;
          const segments = cleaned
            .split(/[,|·•]/)
            .map((s) => s.trim())
            .filter(Boolean);
          const countryIdx = segments.findIndex((seg) => countryRegex.test(seg));
          if (countryIdx > 0) {
            const candidateCity = segments[countryIdx - 1];
            if (
              candidateCity &&
              !candidateCity.includes('@') &&
              !/\d{3,}/.test(candidateCity) &&
              candidateCity.length <= 35
            ) {
              city = candidateCity;
            }
          }
          break;
        }
      }
    }
  }

  return { fullName, city, country };
}

async function extractPdfTextInBrowser(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();

    interface TextChunk {
      str: string;
      x: number;
      y: number;
    }

    const chunks: TextChunk[] = [];
    for (const item of textContent.items) {
      if ('str' in item && typeof item.str === 'string') {
        const text = item.str;
        if (!text.trim()) continue;
        const transform = Array.isArray(item.transform) ? item.transform : [1, 0, 0, 1, 0, 0];
        chunks.push({
          str: text,
          x: Number(transform[4]) || 0,
          y: Number(transform[5]) || 0,
        });
      }
    }

    // Group chunks into visual lines by vertical Y position, top-to-bottom, left-to-right
    chunks.sort((a, b) => {
      if (Math.abs(a.y - b.y) > 4) {
        return b.y - a.y;
      }
      return a.x - b.x;
    });

    const lines: string[] = [];
    let currentLineY: number | null = null;
    let currentLineChunks: TextChunk[] = [];

    const flushLine = () => {
      if (currentLineChunks.length === 0) return;
      currentLineChunks.sort((a, b) => a.x - b.x);
      const lineText = currentLineChunks
        .map((c) => c.str.trim())
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (lineText) lines.push(lineText);
      currentLineChunks = [];
    };

    for (const chunk of chunks) {
      if (currentLineY === null || Math.abs(chunk.y - currentLineY) <= 4) {
        if (currentLineY === null) currentLineY = chunk.y;
        currentLineChunks.push(chunk);
      } else {
        flushLine();
        currentLineY = chunk.y;
        currentLineChunks = [chunk];
      }
    }
    flushLine();

    if (lines.length > 0) {
      pageTexts.push(lines.join('\n'));
    }
  }

  return pageTexts.join('\n\n').trim();
}

export async function extractCvFileInBrowser(file: File): Promise<ExtractedCvFileResult> {
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Please upload a CV file smaller than 10 MB.');
  }

  const lower = file.name.toLowerCase();
  let rawText = '';

  if (lower.endsWith('.docx')) {
    const buffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    rawText = (result.value || '').trim();
  } else if (lower.endsWith('.txt') || file.type === 'text/plain') {
    rawText = (await file.text()).trim();
  } else if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
    rawText = await extractPdfTextInBrowser(file);
  } else {
    throw new Error('Please choose a PDF, DOCX, or TXT CV file.');
  }

  if (!rawText) {
    throw new Error(
      'No readable text was found in that file. Please try a text-based PDF, DOCX, or TXT file, or switch to Built in EuroResume.'
    );
  }

  const header = extractApplicantHeaderFromText(rawText);

  return {
    text: rawText,
    fullName: header.fullName,
    city: header.city,
    country: header.country,
  };
}
