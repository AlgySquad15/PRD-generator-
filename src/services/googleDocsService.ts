import { Language, PRDDocument } from '../types/prd';
import { stripMarkdownFormatting } from '../utils/markdown';

const DOCS_API_BASE = 'https://docs.googleapis.com/v1/documents';

export class GoogleDocsAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GoogleDocsAuthError';
  }
}

export interface GoogleDocReadResult {
  documentId: string;
  title: string;
  url: string;
  markdownContent: string;
  plainText: string;
}

export function getGoogleDocUrl(documentId: string): string {
  return `https://docs.google.com/document/d/${documentId}/edit`;
}

export function extractGoogleDocId(inputOrUrl: string): string {
  const trimmed = inputOrUrl.trim();
  if (!trimmed) return '';
  const match = trimmed.match(/\/document\/d\/([a-zA-Z0-9_-]+)/);
  if (match?.[1]) return match[1];
  const idMatch = trimmed.match(/^[a-zA-Z0-9_-]{15,}$/);
  return idMatch ? trimmed : '';
}

async function docsFetch<T>(
  url: string,
  accessToken: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });

  if (res.status === 401 || res.status === 403) {
    const errBody = await res.json().catch(() => ({}));
    const msg =
      errBody?.error?.message ||
      'Google Docs authorization expired or insufficient permissions. Please sign in again.';
    throw new GoogleDocsAuthError(msg);
  }

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const msg = errBody?.error?.message || `Google Docs API error (${res.status})`;
    throw new Error(msg);
  }

  return (await res.json()) as T;
}

interface TextSegment {
  text: string;
  style?: 'TITLE' | 'SUBTITLE' | 'HEADING_1' | 'HEADING_2' | 'NORMAL_TEXT';
}

function buildStyledBlocks(doc: PRDDocument, language: Language): TextSegment[] {
  const isId = language === 'id';
  const segments: TextSegment[] = [];

  const pushLine = (
    text: string,
    style: TextSegment['style'] = 'NORMAL_TEXT'
  ) => {
    segments.push({ text: `${text}\n`, style });
  };

  // Cover Title & Brand Subtitle
  pushLine(doc.title || 'Product Requirements Document', 'TITLE');
  pushLine(
    `HARRISDEV PRD GENERATOR — ${
      isId
        ? 'Dokumen Spesifikasi Kebutuhan Produk'
        : 'Product Requirements Document'
    }`,
    'SUBTITLE'
  );
  pushLine('');

  // Project Metadata
  pushLine(isId ? 'Informasi Proyek' : 'Project Metadata', 'HEADING_1');
  const metaRows: Array<[string, string]> = [
    [isId ? 'Nama Produk' : 'Product Name', doc.input.productName || '-'],
    [isId ? 'Kategori' : 'Category', doc.input.productCategory || '-'],
    ['Platform', doc.input.platforms.join(', ') || '-'],
    [isId ? 'Kompleksitas' : 'Complexity', doc.input.projectComplexity || '-'],
    [isId ? 'Model Bisnis' : 'Business Model', doc.input.businessModel || '-'],
    [
      'Tech Stack',
      doc.input.preferredTechStack ||
        (isId ? 'Rekomendasi AI' : 'AI Recommended'),
    ],
    [
      isId ? 'Diperbarui' : 'Updated',
      new Date(doc.updatedAt).toLocaleString(isId ? 'id-ID' : 'en-US'),
    ],
  ];
  for (const [label, value] of metaRows) {
    pushLine(`${label}: ${value}`);
  }
  pushLine('');

  // Table of Contents
  pushLine(isId ? 'Daftar Isi' : 'Table of Contents', 'HEADING_1');
  for (const sec of doc.sections) {
    pushLine(`${sec.number}. ${sec.title}`);
  }
  pushLine('');

  // 25 PRD Sections
  for (const sec of doc.sections) {
    pushLine(`${sec.number}. ${sec.title}`, 'HEADING_1');
    const rawLines = (sec.content || '').split('\n');
    let inCode = false;

    for (const rawLine of rawLines) {
      const trimmed = rawLine.trim();
      if (trimmed.startsWith('```')) {
        inCode = !inCode;
        continue;
      }
      if (!trimmed) {
        pushLine('');
        continue;
      }
      if (inCode) {
        pushLine(`    ${rawLine}`);
        continue;
      }
      if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
        pushLine(stripMarkdownFormatting(trimmed), 'HEADING_2');
      } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        pushLine(`• ${stripMarkdownFormatting(trimmed.slice(2))}`);
      } else {
        pushLine(stripMarkdownFormatting(trimmed));
      }
    }
    pushLine('');
  }

  // Appendix: Missing Information & Assumptions
  if (doc.missingInformation.length > 0 || doc.assumptions.length > 0) {
    pushLine(
      isId
        ? 'Lampiran: Celah Informasi & Asumsi'
        : 'Appendix: Missing Information & Assumptions',
      'HEADING_1'
    );
    if (doc.missingInformation.length > 0) {
      pushLine(
        isId
          ? 'Informasi yang Perlu Klarifikasi'
          : 'Information Requiring Clarification',
        'HEADING_2'
      );
      for (const item of doc.missingInformation) {
        pushLine(`• ${item}`);
      }
      pushLine('');
    }
    if (doc.assumptions.length > 0) {
      pushLine(
        isId ? 'Asumsi yang Digunakan' : 'Reasonable Assumptions Made',
        'HEADING_2'
      );
      for (const item of doc.assumptions) {
        pushLine(`• ${item}`);
      }
      pushLine('');
    }
  }

  pushLine('HARRISDEV — CREATE. INNOVATE. GROW.');
  return segments;
}

function buildDocsInsertAndStyleRequests(
  doc: PRDDocument,
  language: Language
): Array<Record<string, unknown>> {
  const segments = buildStyledBlocks(doc, language);
  let fullText = '';
  const styleRanges: Array<{
    startIndex: number;
    endIndex: number;
    namedStyleType: string;
  }> = [];

  for (const seg of segments) {
    const startOffset = fullText.length;
    fullText += seg.text;
    const endOffset = fullText.length;
    if (seg.style && seg.style !== 'NORMAL_TEXT' && seg.text.trim().length > 0) {
      styleRanges.push({
        startIndex: 1 + startOffset,
        endIndex: 1 + endOffset - 1,
        namedStyleType: seg.style,
      });
    }
  }

  const requests: Array<Record<string, unknown>> = [
    {
      insertText: {
        location: { index: 1 },
        text: fullText,
      },
    },
  ];

  for (const range of styleRanges) {
    requests.push({
      updateParagraphStyle: {
        range: {
          startIndex: range.startIndex,
          endIndex: range.endIndex,
        },
        paragraphStyle: {
          namedStyleType: range.namedStyleType,
        },
        fields: 'namedStyleType',
      },
    });
  }

  return requests;
}

export async function createGoogleDocFromPRD(
  doc: PRDDocument,
  language: Language,
  accessToken: string
): Promise<{ documentId: string; url: string; title: string }> {
  const docTitle = `${doc.title} — PRD`;
  const created = await docsFetch<{ documentId: string; title: string }>(
    DOCS_API_BASE,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({ title: docTitle }),
    }
  );

  const requests = buildDocsInsertAndStyleRequests(doc, language);
  await docsFetch(`${DOCS_API_BASE}/${created.documentId}:batchUpdate`, accessToken, {
    method: 'POST',
    body: JSON.stringify({ requests }),
  });

  return {
    documentId: created.documentId,
    title: created.title || docTitle,
    url: getGoogleDocUrl(created.documentId),
  };
}

export async function updateGoogleDocFromPRD(
  documentId: string,
  doc: PRDDocument,
  language: Language,
  accessToken: string
): Promise<{ documentId: string; url: string }> {
  const existing = await docsFetch<{
    documentId: string;
    body?: { content?: Array<{ endIndex?: number }> };
  }>(`${DOCS_API_BASE}/${documentId}`, accessToken);

  const contentList = existing.body?.content || [];
  const lastElement = contentList[contentList.length - 1];
  const maxEndIndex = lastElement?.endIndex ?? 1;

  const requests: Array<Record<string, unknown>> = [];
  if (maxEndIndex > 2) {
    requests.push({
      deleteContentRange: {
        range: {
          startIndex: 1,
          endIndex: maxEndIndex - 1,
        },
      },
    });
  }

  requests.push(...buildDocsInsertAndStyleRequests(doc, language));

  await docsFetch(`${DOCS_API_BASE}/${documentId}:batchUpdate`, accessToken, {
    method: 'POST',
    body: JSON.stringify({ requests }),
  });

  return {
    documentId,
    url: getGoogleDocUrl(documentId),
  };
}

interface DocsParagraphElement {
  textRun?: { content?: string };
}

interface DocsStructuralElement {
  paragraph?: {
    paragraphStyle?: { namedStyleType?: string };
    bullet?: unknown;
    elements?: DocsParagraphElement[];
  };
  table?: {
    tableRows?: Array<{
      tableCells?: Array<{
        content?: DocsStructuralElement[];
      }>;
    }>;
  };
}

function extractParagraphText(elements?: DocsParagraphElement[]): string {
  if (!elements) return '';
  return elements
    .map((el) => el.textRun?.content || '')
    .join('')
    .replace(/\n$/, '');
}

export async function readGoogleDoc(
  documentIdOrUrl: string,
  accessToken: string
): Promise<GoogleDocReadResult> {
  const documentId = extractGoogleDocId(documentIdOrUrl);
  if (!documentId) {
    throw new Error('Invalid Google Docs URL or Document ID.');
  }

  const data = await docsFetch<{
    documentId: string;
    title?: string;
    body?: { content?: DocsStructuralElement[] };
  }>(`${DOCS_API_BASE}/${documentId}`, accessToken);

  const mdLines: string[] = [];
  const plainLines: string[] = [];

  for (const el of data.body?.content || []) {
    if (el.paragraph) {
      const text = extractParagraphText(el.paragraph.elements).trim();
      if (!text) {
        mdLines.push('');
        continue;
      }

      plainLines.push(text);
      const style = el.paragraph.paragraphStyle?.namedStyleType || 'NORMAL_TEXT';
      if (style === 'TITLE' || style === 'HEADING_1') {
        mdLines.push(`# ${text}`);
      } else if (style === 'HEADING_2') {
        mdLines.push(`## ${text}`);
      } else if (style === 'HEADING_3' || style === 'HEADING_4') {
        mdLines.push(`### ${text}`);
      } else if (el.paragraph.bullet) {
        mdLines.push(`- ${text}`);
      } else {
        mdLines.push(text);
      }
    } else if (el.table?.tableRows) {
      const rows = el.table.tableRows;
      rows.forEach((row, rowIdx) => {
        const cellTexts = (row.tableCells || []).map((cell) =>
          (cell.content || [])
            .map((c) => extractParagraphText(c.paragraph?.elements).trim())
            .filter(Boolean)
            .join(' ')
            .replace(/\|/g, '\\|')
        );
        if (cellTexts.length > 0) {
          mdLines.push(`| ${cellTexts.join(' | ')} |`);
          plainLines.push(cellTexts.join(' — '));
          if (rowIdx === 0) {
            mdLines.push(`| ${cellTexts.map(() => '---').join(' | ')} |`);
          }
        }
      });
      mdLines.push('');
    }
  }

  const title = data.title || 'Google Document';
  return {
    documentId: data.documentId,
    title,
    url: getGoogleDocUrl(data.documentId),
    markdownContent: mdLines.join('\n').replace(/\n{3,}/g, '\n\n').trim(),
    plainText: plainLines.join('\n').trim(),
  };
}
