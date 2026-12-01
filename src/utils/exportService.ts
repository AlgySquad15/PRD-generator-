import { jsPDF } from 'jspdf';
import {
  AlignmentType,
  Document,
  Footer,
  Header,
  HeadingLevel,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  TableOfContents,
  TextRun,
} from 'docx';
import { Language, PRDDocument } from '../types/prd';
import { stripMarkdownFormatting } from './markdown';

function slugifyFilename(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'prd-document'
  );
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildFullPRDMarkdown(doc: PRDDocument, language: Language): string {
  const isId = language === 'id';
  const lines: string[] = [];

  // Cover Block
  lines.push(`# ${doc.title}`);
  lines.push('');
  lines.push(`> **HARRISDEV PRD GENERATOR** — Product Requirements Document`);
  lines.push('');
  lines.push(`| ${isId ? 'Atribut' : 'Attribute'} | ${isId ? 'Detail' : 'Details'} |`);
  lines.push('| --- | --- |');
  lines.push(`| ${isId ? 'Nama Produk' : 'Product Name'} | ${doc.input.productName} |`);
  lines.push(`| ${isId ? 'Kategori' : 'Category'} | ${doc.input.productCategory} |`);
  lines.push(`| Platform | ${doc.input.platforms.join(', ') || '-'} |`);
  lines.push(`| ${isId ? 'Kompleksitas' : 'Complexity'} | ${doc.input.projectComplexity} |`);
  lines.push(`| ${isId ? 'Model Bisnis' : 'Business Model'} | ${doc.input.businessModel || '-'} |`);
  lines.push(`| ${isId ? 'Diperbarui' : 'Updated'} | ${new Date(doc.updatedAt).toLocaleString(isId ? 'id-ID' : 'en-US')} |`);
  lines.push('');
  lines.push('---');
  lines.push('');

  // Table of Contents
  lines.push(`## ${isId ? 'Daftar Isi' : 'Table of Contents'}`);
  lines.push('');
  for (const sec of doc.sections) {
    const anchor = `${sec.number}-${sec.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')}`;
    lines.push(`${sec.number}. [${sec.title}](#${anchor})`);
  }
  lines.push('');
  lines.push('---');
  lines.push('');

  // Sections 1 - 25
  for (const sec of doc.sections) {
    lines.push(`## ${sec.number}. ${sec.title}`);
    lines.push('');
    lines.push(sec.content.trim() || (isId ? '_Belum ada konten._' : '_No content yet._'));
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  if (doc.missingInformation.length > 0 || doc.assumptions.length > 0) {
    lines.push(`## ${isId ? 'Lampiran: Celah Informasi & Asumsi' : 'Appendix: Missing Information & Assumptions'}`);
    lines.push('');
    if (doc.missingInformation.length > 0) {
      lines.push(`### ${isId ? 'Informasi yang Perlu Klarifikasi' : 'Information Requiring Clarification'}`);
      doc.missingInformation.forEach((item) => lines.push(`- ${item}`));
      lines.push('');
    }
    if (doc.assumptions.length > 0) {
      lines.push(`### ${isId ? 'Asumsi yang Digunakan' : 'Reasonable Assumptions Made'}`);
      doc.assumptions.forEach((item) => lines.push(`- ${item}`));
      lines.push('');
    }
  }

  lines.push('---');
  lines.push('*HARRISDEV — CREATE. INNOVATE. GROW.*');

  return lines.join('\n');
}

export function exportToMarkdown(doc: PRDDocument, language: Language): void {
  const md = buildFullPRDMarkdown(doc, language);
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  downloadBlob(blob, `${slugifyFilename(doc.title)}-PRD.md`);
}

export function exportMarkdownString(title: string, markdownContent: string): void {
  const fullContent = `# ${title}\n\n${markdownContent.trim()}\n\n---\n*HARRISDEV — CREATE. INNOVATE. GROW.*\n`;
  const blob = new Blob([fullContent], { type: 'text/markdown;charset=utf-8' });
  downloadBlob(blob, `${slugifyFilename(title)}.md`);
}

export function exportMarkdownToPDF(
  title: string,
  subtitle: string,
  markdownContent: string,
  language: Language
): void {
  const isId = language === 'id';
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const marginX = 52;
  const maxWidth = pageWidth - marginX * 2;

  // Compact branded header band
  pdf.setFillColor(6, 11, 24);
  pdf.rect(0, 0, pageWidth, 128, 'F');
  pdf.setTextColor(56, 189, 248);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10);
  pdf.text('HARRISDEV PRD GENERATOR', marginX, 42);

  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(18);
  const titleLines = pdf.splitTextToSize(title, maxWidth);
  pdf.text(titleLines, marginX, 68);

  pdf.setTextColor(148, 163, 184);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.text(subtitle, marginX, 68 + titleLines.length * 22 + 4);

  let y = 160;
  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 56) {
      pdf.addPage();
      y = 56;
    }
  };

  let inCodeBlock = false;
  for (const rawLine of (markdownContent || '').split('\n')) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      y += 4;
      continue;
    }

    if (!trimmed) {
      y += 7;
      continue;
    }

    if (inCodeBlock) {
      pdf.setFont('courier', 'normal');
      pdf.setFontSize(8.5);
      pdf.setTextColor(30, 41, 59);
      const codeLines = pdf.splitTextToSize(rawLine, maxWidth - 16);
      for (const cLine of codeLines) {
        ensureSpace(13);
        pdf.text(cLine, marginX + 8, y);
        y += 12;
      }
      continue;
    }

    if (trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
      ensureSpace(28);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(13);
      pdf.setTextColor(30, 64, 175);
      const hLines = pdf.splitTextToSize(stripMarkdownFormatting(trimmed), maxWidth);
      pdf.text(hLines, marginX, y);
      y += hLines.length * 17 + 6;
    } else if (trimmed.startsWith('### ')) {
      ensureSpace(22);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.setTextColor(15, 23, 42);
      const subLines = pdf.splitTextToSize(stripMarkdownFormatting(trimmed), maxWidth);
      pdf.text(subLines, marginX, y);
      y += subLines.length * 15 + 4;
    } else {
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);
      pdf.setTextColor(51, 65, 85);
      const clean = stripMarkdownFormatting(trimmed);
      const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('* ');
      const textOut = isBullet ? `• ${clean.replace(/^[-*]\s+/, '')}` : clean;
      const wrapped = pdf.splitTextToSize(textOut, maxWidth - (isBullet ? 12 : 0));
      for (const wLine of wrapped) {
        ensureSpace(15);
        pdf.text(wLine, marginX + (isBullet ? 10 : 0), y);
        y += 14;
      }
      y += 2;
    }
  }

  const totalPages = pdf.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(148, 163, 184);
    pdf.text('HARRISDEV — CREATE. INNOVATE. GROW.', marginX, pageHeight - 28);
    pdf.text(
      isId ? `Halaman ${p} dari ${totalPages}` : `Page ${p} of ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 28,
      { align: 'right' }
    );
  }

  pdf.save(`${slugifyFilename(title)}.pdf`);
}

export function exportToPDF(doc: PRDDocument, language: Language): void {
  const isId = language === 'id';
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const marginX = 52;
  const maxWidth = pageWidth - marginX * 2;

  // --- COVER PAGE ---
  pdf.setFillColor(6, 11, 24);
  pdf.rect(0, 0, pageWidth, 260, 'F');

  pdf.setFillColor(37, 99, 235);
  pdf.rect(marginX, 64, 54, 4, 'F');

  pdf.setTextColor(56, 189, 248);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.text('HARRISDEV PRD GENERATOR', marginX, 92);

  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(26);
  const coverTitleLines = pdf.splitTextToSize(doc.title, maxWidth);
  pdf.text(coverTitleLines, marginX, 134);

  pdf.setTextColor(148, 163, 184);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(12);
  pdf.text(
    isId ? 'Dokumen Spesifikasi Kebutuhan Produk (PRD)' : 'Product Requirements Document (PRD)',
    marginX,
    134 + coverTitleLines.length * 30 + 10
  );

  // Metadata Box on Cover
  let metaY = 310;
  pdf.setTextColor(15, 23, 42);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(13);
  pdf.text(isId ? 'Informasi Proyek' : 'Project Metadata', marginX, metaY);
  metaY += 18;

  const metaRows: Array<[string, string]> = [
    [isId ? 'Nama Produk' : 'Product Name', doc.input.productName || '-'],
    [isId ? 'Kategori' : 'Category', doc.input.productCategory || '-'],
    ['Platform', doc.input.platforms.join(', ') || '-'],
    [isId ? 'Kompleksitas' : 'Complexity', doc.input.projectComplexity || '-'],
    [isId ? 'Model Bisnis' : 'Business Model', doc.input.businessModel || '-'],
    [isId ? 'Tech Stack' : 'Tech Stack', doc.input.preferredTechStack || 'AI Recommended'],
    [isId ? 'Tanggal Dokumen' : 'Document Date', new Date(doc.updatedAt).toLocaleDateString(isId ? 'id-ID' : 'en-US')],
  ];

  pdf.setFontSize(10);
  for (const [label, val] of metaRows) {
    pdf.setDrawColor(226, 232, 240);
    pdf.line(marginX, metaY + 6, pageWidth - marginX, metaY + 6);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(71, 85, 105);
    pdf.text(label, marginX, metaY);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(15, 23, 42);
    const valLines = pdf.splitTextToSize(val, maxWidth - 150);
    pdf.text(valLines, marginX + 150, metaY);
    metaY += Math.max(22, valLines.length * 14 + 8);
  }

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.setTextColor(100, 116, 139);
  pdf.text('HARRISDEV — CREATE. INNOVATE. GROW.', marginX, pageHeight - 48);

  // --- TABLE OF CONTENTS PAGE ---
  pdf.addPage();
  let y = 64;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(18);
  pdf.setTextColor(15, 23, 42);
  pdf.text(isId ? 'Daftar Isi' : 'Table of Contents', marginX, y);
  y += 28;

  // Placeholder TOC entries (will update with actual page numbers after rendering)
  const tocPageIndex = pdf.getNumberOfPages();
  const sectionPages: Array<{ number: number; title: string; page: number }> = [];

  // Reserve space by rendering sections on subsequent pages first
  pdf.addPage();
  y = 64;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 60) {
      pdf.addPage();
      y = 64;
    }
  };

  for (const sec of doc.sections) {
    ensureSpace(64);
    sectionPages.push({
      number: sec.number,
      title: sec.title,
      page: pdf.getNumberOfPages(),
    });

    // Numbered section heading
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.setTextColor(30, 64, 175);
    const headingText = `${sec.number}. ${sec.title}`;
    const headingLines = pdf.splitTextToSize(headingText, maxWidth);
    pdf.text(headingLines, marginX, y);
    y += headingLines.length * 18 + 6;

    pdf.setDrawColor(219, 234, 254);
    pdf.line(marginX, y - 2, pageWidth - marginX, y - 2);
    y += 10;

    // Parse section lines cleanly
    const rawLines = (sec.content || '').split('\n');
    let inCodeBlock = false;
    for (const rawLine of rawLines) {
      const trimmed = rawLine.trim();
      if (trimmed.startsWith('```')) {
        inCodeBlock = !inCodeBlock;
        y += 4;
        continue;
      }

      if (!trimmed) {
        y += 7;
        continue;
      }

      if (inCodeBlock) {
        pdf.setFont('courier', 'normal');
        pdf.setFontSize(8.5);
        pdf.setTextColor(30, 41, 59);
        const codeLines = pdf.splitTextToSize(rawLine, maxWidth - 16);
        for (const cLine of codeLines) {
          ensureSpace(13);
          pdf.text(cLine, marginX + 8, y);
          y += 12;
        }
        continue;
      }

      if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
        ensureSpace(24);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(11);
        pdf.setTextColor(15, 23, 42);
        const subLines = pdf.splitTextToSize(stripMarkdownFormatting(trimmed), maxWidth);
        pdf.text(subLines, marginX, y);
        y += subLines.length * 15 + 4;
      } else {
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        pdf.setTextColor(51, 65, 85);
        const clean = stripMarkdownFormatting(trimmed);
        const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('* ');
        const textOut = isBullet ? `• ${clean.replace(/^[-*]\s+/, '')}` : clean;
        const wrapped = pdf.splitTextToSize(textOut, maxWidth - (isBullet ? 12 : 0));
        for (const wLine of wrapped) {
          ensureSpace(15);
          pdf.text(wLine, marginX + (isBullet ? 10 : 0), y);
          y += 14;
        }
        y += 2;
      }
    }

    y += 14;
  }

  // Appendix: Missing Information & Assumptions
  if (doc.missingInformation.length > 0 || doc.assumptions.length > 0) {
    ensureSpace(64);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.setTextColor(30, 64, 175);
    pdf.text(
      isId ? 'Lampiran: Celah Informasi & Asumsi' : 'Appendix: Missing Information & Assumptions',
      marginX,
      y
    );
    y += 22;

    const renderList = (heading: string, items: string[]) => {
      if (items.length === 0) return;
      ensureSpace(24);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.setTextColor(15, 23, 42);
      pdf.text(heading, marginX, y);
      y += 16;

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);
      pdf.setTextColor(51, 65, 85);
      for (const item of items) {
        const wrapped = pdf.splitTextToSize(`• ${item}`, maxWidth - 12);
        for (const line of wrapped) {
          ensureSpace(15);
          pdf.text(line, marginX + 10, y);
          y += 14;
        }
      }
      y += 8;
    };

    renderList(
      isId ? 'Informasi yang Perlu Klarifikasi' : 'Information Requiring Clarification',
      doc.missingInformation
    );
    renderList(
      isId ? 'Asumsi yang Digunakan' : 'Reasonable Assumptions Made',
      doc.assumptions
    );
  }

  // Go back to TOC page and populate exact section page numbers
  pdf.setPage(tocPageIndex);
  let tocY = 98;
  pdf.setFontSize(10);
  for (const item of sectionPages) {
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(30, 41, 59);
    const label = `${item.number}. ${item.title}`;
    pdf.text(label, marginX, tocY);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(37, 99, 235);
    pdf.text(String(item.page), pageWidth - marginX, tocY, { align: 'right' });
    pdf.setDrawColor(241, 245, 249);
    pdf.line(marginX, tocY + 5, pageWidth - marginX, tocY + 5);
    tocY += 22;
  }

  // Add consistent headers and footers with page numbers on pages 2..N
  const totalPages = pdf.getNumberOfPages();
  for (let p = 2; p <= totalPages; p++) {
    pdf.setPage(p);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(148, 163, 184);
    pdf.text(`${doc.title} — HARRISDEV PRD`, marginX, 34);
    pdf.text(
      isId ? `Halaman ${p} dari ${totalPages}` : `Page ${p} of ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 28,
      { align: 'right' }
    );
    pdf.text('HARRISDEV — CREATE. INNOVATE. GROW.', marginX, pageHeight - 28);
  }

  pdf.save(`${slugifyFilename(doc.title)}-PRD.pdf`);
}

export async function exportToDocx(doc: PRDDocument, language: Language): Promise<void> {
  const isId = language === 'id';
  const children: Array<Paragraph | TableOfContents> = [];

  // Cover Page
  children.push(
    new Paragraph({
      spacing: { before: 1200, after: 200 },
      children: [
        new TextRun({
          text: 'HARRISDEV PRD GENERATOR',
          bold: true,
          color: '2563EB',
          size: 24,
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: doc.title,
          bold: true,
          color: '0F172A',
          size: 48,
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 480 },
      children: [
        new TextRun({
          text: isId
            ? 'Dokumen Spesifikasi Kebutuhan Produk (Product Requirements Document)'
            : 'Product Requirements Document (PRD)',
          color: '475569',
          size: 26,
        }),
      ],
    })
  );

  const metaItems: Array<[string, string]> = [
    [isId ? 'Nama Produk' : 'Product Name', doc.input.productName],
    [isId ? 'Kategori' : 'Category', doc.input.productCategory],
    ['Platform', doc.input.platforms.join(', ') || '-'],
    [isId ? 'Kompleksitas' : 'Complexity', doc.input.projectComplexity],
    [isId ? 'Model Bisnis' : 'Business Model', doc.input.businessModel || '-'],
    [isId ? 'Diperbarui' : 'Updated', new Date(doc.updatedAt).toLocaleString(isId ? 'id-ID' : 'en-US')],
  ];

  for (const [k, v] of metaItems) {
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({ text: `${k}: `, bold: true, size: 22, color: '334155' }),
          new TextRun({ text: v || '-', size: 22, color: '0F172A' }),
        ],
      })
    );
  }

  children.push(
    new Paragraph({
      spacing: { before: 1200 },
      children: [
        new TextRun({
          text: 'HARRISDEV — CREATE. INNOVATE. GROW.',
          bold: true,
          size: 20,
          color: '64748B',
        }),
      ],
    }),
    new Paragraph({ children: [new PageBreak()] })
  );

  // Table of Contents
  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 200 },
      children: [new TextRun({ text: isId ? 'Daftar Isi' : 'Table of Contents', bold: true, size: 32 })],
    }),
    new TableOfContents('Table of Contents', {
      hyperlink: true,
      headingStyleRange: '1-2',
    })
  );

  for (const sec of doc.sections) {
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: `${sec.number}. ${sec.title}`,
            size: 20,
            color: '1E40AF',
          }),
        ],
      })
    );
  }

  children.push(new Paragraph({ children: [new PageBreak()] }));

  // 25 Sections
  for (const sec of doc.sections) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 320, after: 140 },
        children: [
          new TextRun({
            text: `${sec.number}. ${sec.title}`,
            bold: true,
            size: 28,
            color: '1D4ED8',
          }),
        ],
      })
    );

    const lines = (sec.content || '').split('\n');
    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (!trimmed || trimmed.startsWith('```')) continue;

      if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
        children.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 180, after: 80 },
            children: [
              new TextRun({
                text: stripMarkdownFormatting(trimmed),
                bold: true,
                size: 24,
                color: '0F172A',
              }),
            ],
          })
        );
      } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: stripMarkdownFormatting(trimmed.replace(/^[-*]\s+/, '')),
                size: 21,
                color: '334155',
              }),
            ],
          })
        );
      } else {
        children.push(
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: stripMarkdownFormatting(trimmed),
                size: 21,
                color: '334155',
              }),
            ],
          })
        );
      }
    }
  }

  const wordDoc = new Document({
    features: {
      updateFields: true,
    },
    sections: [
      {
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: `${doc.title} — HARRISDEV PRD GENERATOR`,
                    size: 16,
                    color: '64748B',
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({ text: 'HARRISDEV — CREATE. INNOVATE. GROW.   |   ', size: 16, color: '64748B' }),
                  new TextRun({ children: [PageNumber.CURRENT], size: 16, color: '64748B' }),
                  new TextRun({ text: ' / ', size: 16, color: '64748B' }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 16, color: '64748B' }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(wordDoc);
  downloadBlob(blob, `${slugifyFilename(doc.title)}-PRD.docx`);
}
