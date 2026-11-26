import { PDFDocument, PDFName, PDFString, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import { sanitizeExternalUrl } from '../data/resume';
import type { ResumeData, ResumeEntry } from '../types';

const PAGE_WIDTH = 595.28; // A4 width in pt
const PAGE_HEIGHT = 841.89; // A4 height in pt
const MARGIN_X = 42;
const MARGIN_TOP = 38;
const MARGIN_BOTTOM = 38;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;
const INK_BLACK = rgb(0.05, 0.05, 0.05);
const INK_MUTED = rgb(0.18, 0.18, 0.18);

const WINANSI_SAFE_REPLACEMENTS: Record<string, string> = {
  '✦': '-',
  '★': '*',
  '☆': '*',
  '→': '->',
  '↗': '',
  '←': '<-',
  '\u00A0': ' ',
  '\u200B': '',
};

/**
 * Normalizes strings to characters supported by PDF Standard 14 WinAnsi encoding
 * so user-pasted symbols never throw during PDF serialization.
 */
function toPdfSafeText(input: string): string {
  let out = '';
  for (const ch of input) {
    const mapped = WINANSI_SAFE_REPLACEMENTS[ch];
    if (mapped !== undefined) {
      out += mapped;
      continue;
    }
    const code = ch.charCodeAt(0);
    const isAscii = code >= 0x20 && code <= 0x7e;
    const isLatin1 = code >= 0x00a0 && code <= 0x00ff;
    const isWinAnsiExtra =
      code === 0x2013 || // en-dash
      code === 0x2014 || // em-dash
      code === 0x2018 ||
      code === 0x2019 ||
      code === 0x201c ||
      code === 0x201d ||
      code === 0x2022 || // bullet
      code === 0x2026; // ellipsis
    out += isAscii || isLatin1 || isWinAnsiExtra ? ch : ' ';
  }
  return out.replace(/\s+/g, ' ').trim();
}

function findSpecValue(data: ResumeData, keyword: string): string {
  const match = data.specStrip.find((item) =>
    item.label.trim().toLowerCase().includes(keyword.toLowerCase())
  );
  return match?.value.trim() ?? '';
}

function wrapText(text: string, font: PDFFont, fontSize: number, maxWidth: number): string[] {
  const clean = toPdfSafeText(text);
  if (!clean) return [];

  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (font.widthOfTextAtSize(word, fontSize) <= maxWidth) {
        current = word;
      } else {
        // Hard-break very long unbroken tokens (e.g. URLs)
        let chunk = '';
        for (const ch of word) {
          const nextChunk = chunk + ch;
          if (font.widthOfTextAtSize(nextChunk, fontSize) <= maxWidth) {
            chunk = nextChunk;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

function addUriAnnotation(
  doc: PDFDocument,
  page: PDFPage,
  x: number,
  y: number,
  width: number,
  height: number,
  uri: string
) {
  const linkAnnot = doc.context.obj({
    Type: 'Annot',
    Subtype: 'Link',
    Rect: [x, y - 2, x + width, y + height],
    Border: [0, 0, 0],
    A: {
      Type: 'Action',
      S: 'URI',
      URI: PDFString.of(uri),
    },
  });
  const ref = doc.context.register(linkAnnot);
  const existing = page.node.lookup(PDFName.of('Annots'));
  if (existing && 'push' in existing && typeof existing.push === 'function') {
    existing.push(ref);
  } else {
    page.node.set(PDFName.of('Annots'), doc.context.obj([ref]));
  }
}

function drawJustifiedLine(
  page: PDFPage,
  line: string,
  x: number,
  y: number,
  maxWidth: number,
  font: PDFFont,
  fontSize: number,
  color: ReturnType<typeof rgb>,
  isLastLine: boolean
) {
  if (isLastLine) {
    page.drawText(line, { x, y, size: fontSize, font, color });
    return;
  }

  const words = line.split(' ').filter(Boolean);
  if (words.length <= 1) {
    page.drawText(line, { x, y, size: fontSize, font, color });
    return;
  }

  const totalWordsWidth = words.reduce(
    (sum, word) => sum + font.widthOfTextAtSize(word, fontSize),
    0
  );
  const gapCount = words.length - 1;
  const gapWidth = (maxWidth - totalWordsWidth) / gapCount;
  const normalSpaceWidth = font.widthOfTextAtSize(' ', fontSize);

  // Guard against overly stretched gaps on rare short lines
  if (gapWidth <= 0 || gapWidth > normalSpaceWidth * 4) {
    page.drawText(line, { x, y, size: fontSize, font, color });
    return;
  }

  let cursorX = x;
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    page.drawText(word, { x: cursorX, y, size: fontSize, font, color });
    cursorX += font.widthOfTextAtSize(word, fontSize) + gapWidth;
  }
}

export async function buildResumePdfBlob(
  data: ResumeData
): Promise<{ blob: Blob; bytes: Uint8Array; filename: string }> {
  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.TimesRoman);
  const fontBold = await doc.embedFont(StandardFonts.TimesRomanBold);
  const fontItalic = await doc.embedFont(StandardFonts.TimesRomanItalic);

  let page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let cursorY = PAGE_HEIGHT - MARGIN_TOP;

  const ensureSpace = (neededPt: number) => {
    if (cursorY - neededPt < MARGIN_BOTTOM) {
      page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      cursorY = PAGE_HEIGHT - MARGIN_TOP;
    }
  };

  // 1. Header: Name, Contact Links, Location
  const rawIdentity = findSpecValue(data, 'identity') || 'Syafiq Abiyyu Taqi';
  const displayName = toPdfSafeText(rawIdentity.replace(/\s*\([^)]*\)\s*$/, '')).toUpperCase();
  const nameSize = 18;
  const nameWidth = fontBold.widthOfTextAtSize(displayName, nameSize);
  page.drawText(displayName, {
    x: (PAGE_WIDTH - nameWidth) / 2,
    y: cursorY - nameSize,
    size: nameSize,
    font: fontBold,
    color: INK_BLACK,
  });
  cursorY -= nameSize + 7;

  const cleanEmail = toPdfSafeText(data.links.email.replace(/[\r\n\s]+/g, ''));
  const safeGithubUrl = sanitizeExternalUrl(data.links.githubUrl);
  const safeLinkedinUrl = sanitizeExternalUrl(data.links.linkedinUrl);

  const contactSegments: { label: string; uri: string }[] = [];
  if (cleanEmail) {
    contactSegments.push({ label: cleanEmail, uri: `mailto:${cleanEmail}` });
  }
  if (safeLinkedinUrl) {
    contactSegments.push({
      label: toPdfSafeText(safeLinkedinUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')),
      uri: safeLinkedinUrl,
    });
  }
  if (safeGithubUrl) {
    contactSegments.push({
      label: toPdfSafeText(safeGithubUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')),
      uri: safeGithubUrl,
    });
  }

  if (contactSegments.length > 0) {
    const contactSize = 9.2;
    const sep = '  |  ';
    const sepWidth = fontRegular.widthOfTextAtSize(sep, contactSize);
    const totalContactWidth =
      contactSegments.reduce((sum, seg) => sum + fontRegular.widthOfTextAtSize(seg.label, contactSize), 0) +
      sepWidth * Math.max(0, contactSegments.length - 1);

    let x = (PAGE_WIDTH - totalContactWidth) / 2;
    const y = cursorY - contactSize;

    contactSegments.forEach((seg, idx) => {
      const segWidth = fontRegular.widthOfTextAtSize(seg.label, contactSize);
      page.drawText(seg.label, {
        x,
        y,
        size: contactSize,
        font: fontRegular,
        color: INK_BLACK,
      });
      page.drawLine({
        start: { x, y: y - 1.5 },
        end: { x: x + segWidth, y: y - 1.5 },
        thickness: 0.5,
        color: INK_BLACK,
      });
      addUriAnnotation(doc, page, x, y, segWidth, contactSize, seg.uri);
      x += segWidth;

      if (idx < contactSegments.length - 1) {
        page.drawText(sep, {
          x,
          y,
          size: contactSize,
          font: fontRegular,
          color: INK_MUTED,
        });
        x += sepWidth;
      }
    });
    cursorY -= contactSize + 5;
  }

  const location = toPdfSafeText(findSpecValue(data, 'location'));
  if (location) {
    const locSize = 9.2;
    const locWidth = fontRegular.widthOfTextAtSize(location, locSize);
    page.drawText(location, {
      x: (PAGE_WIDTH - locWidth) / 2,
      y: cursorY - locSize,
      size: locSize,
      font: fontRegular,
      color: INK_BLACK,
    });
    cursorY -= locSize + 8;
  } else {
    cursorY -= 4;
  }

  // 2. Summary paragraph (directly below header, justified like reference)
  if (data.summary.trim()) {
    const summarySize = 9.4;
    const summaryLineHeight = 12.6;
    const lines = wrapText(data.summary, fontRegular, summarySize, CONTENT_WIDTH);
    lines.forEach((line, idx) => {
      ensureSpace(summaryLineHeight);
      drawJustifiedLine(
        page,
        line,
        MARGIN_X,
        cursorY - summarySize,
        CONTENT_WIDTH,
        fontRegular,
        summarySize,
        INK_BLACK,
        idx === lines.length - 1
      );
      cursorY -= summaryLineHeight;
    });
    cursorY -= 7;
  }

  const drawSectionHeading = (title: string) => {
    const headingSize = 10.2;
    ensureSpace(26);
    page.drawText(title, {
      x: MARGIN_X,
      y: cursorY - headingSize,
      size: headingSize,
      font: fontBold,
      color: INK_BLACK,
    });
    const ruleY = cursorY - headingSize - 3.5;
    page.drawLine({
      start: { x: MARGIN_X, y: ruleY },
      end: { x: PAGE_WIDTH - MARGIN_X, y: ruleY },
      thickness: 0.75,
      color: INK_BLACK,
    });
    cursorY -= headingSize + 10;
  };

  const drawBullets = (bullets: string[]) => {
    const bulletSize = 9.2;
    const lineHeight = 12.2;
    const bulletIndent = 10;
    const textIndent = 18;
    const maxBulletWidth = CONTENT_WIDTH - textIndent;

    for (const rawBullet of bullets) {
      const lines = wrapText(rawBullet, fontRegular, bulletSize, maxBulletWidth);
      if (lines.length === 0) continue;

      ensureSpace(lineHeight);
      page.drawText('•', {
        x: MARGIN_X + bulletIndent,
        y: cursorY - bulletSize,
        size: bulletSize,
        font: fontRegular,
        color: INK_BLACK,
      });

      lines.forEach((line, idx) => {
        ensureSpace(lineHeight);
        drawJustifiedLine(
          page,
          line,
          MARGIN_X + textIndent,
          cursorY - bulletSize,
          maxBulletWidth,
          fontRegular,
          bulletSize,
          INK_BLACK,
          idx === lines.length - 1
        );
        cursorY -= lineHeight;
      });
    }
  };

  const drawStandardSection = (heading: string, entries: ResumeEntry[]) => {
    if (entries.length === 0) return;
    drawSectionHeading(heading);

    entries.forEach((entry, idx) => {
      const titleText = toPdfSafeText(entry.title);
      const locText = toPdfSafeText(entry.location);
      const subText = toPdfSafeText(entry.subtitle);
      const periodText = toPdfSafeText(entry.period);

      ensureSpace(28);

      const titleSize = 9.8;
      const metaSize = 9.2;
      if (titleText) {
        page.drawText(titleText, {
          x: MARGIN_X,
          y: cursorY - titleSize,
          size: titleSize,
          font: fontBold,
          color: INK_BLACK,
        });
      }
      if (locText) {
        const locWidth = fontRegular.widthOfTextAtSize(locText, metaSize);
        page.drawText(locText, {
          x: PAGE_WIDTH - MARGIN_X - locWidth,
          y: cursorY - metaSize,
          size: metaSize,
          font: fontRegular,
          color: INK_BLACK,
        });
      }
      cursorY -= 12.5;

      if (subText || periodText) {
        const subSize = 9.3;
        if (subText) {
          page.drawText(subText, {
            x: MARGIN_X,
            y: cursorY - subSize,
            size: subSize,
            font: fontItalic,
            color: INK_BLACK,
          });
        }
        if (periodText) {
          const perWidth = fontRegular.widthOfTextAtSize(periodText, metaSize);
          page.drawText(periodText, {
            x: PAGE_WIDTH - MARGIN_X - perWidth,
            y: cursorY - metaSize,
            size: metaSize,
            font: fontRegular,
            color: INK_BLACK,
          });
        }
        cursorY -= 12;
      }

      drawBullets(entry.bullets);
      cursorY -= idx < entries.length - 1 ? 6 : 7;
    });
  };

  // 3. Education & Experience
  drawStandardSection('EDUCATION', data.education);
  drawStandardSection('EXPERIENCE', data.experience);

  // 4. Selected Projects (inline Title | Italic Subtitle + right-aligned Period)
  if (data.projects.length > 0) {
    drawSectionHeading('SELECTED PROJECTS');

    data.projects.forEach((project, idx) => {
      const titleText = toPdfSafeText(project.title);
      const subText = toPdfSafeText(project.subtitle);
      const periodText = toPdfSafeText(project.period);

      ensureSpace(24);
      const titleSize = 9.8;
      const subSize = 9.3;
      const metaSize = 9.2;

      let x = MARGIN_X;
      if (titleText) {
        page.drawText(titleText, {
          x,
          y: cursorY - titleSize,
          size: titleSize,
          font: fontBold,
          color: INK_BLACK,
        });
        x += fontBold.widthOfTextAtSize(titleText, titleSize);
      }

      if (subText) {
        const divider = titleText ? '  |  ' : '';
        if (divider) {
          page.drawText(divider, {
            x,
            y: cursorY - subSize,
            size: subSize,
            font: fontRegular,
            color: INK_MUTED,
          });
          x += fontRegular.widthOfTextAtSize(divider, subSize);
        }
        page.drawText(subText, {
          x,
          y: cursorY - subSize,
          size: subSize,
          font: fontItalic,
          color: INK_BLACK,
        });
      }

      if (periodText) {
        const perWidth = fontRegular.widthOfTextAtSize(periodText, metaSize);
        page.drawText(periodText, {
          x: PAGE_WIDTH - MARGIN_X - perWidth,
          y: cursorY - metaSize,
          size: metaSize,
          font: fontRegular,
          color: INK_BLACK,
        });
      }

      cursorY -= 12.5;
      drawBullets(project.bullets);
      cursorY -= idx < data.projects.length - 1 ? 6 : 7;
    });
  }

  // 5. Technical Skills
  const visibleSkills = data.skills.filter(
    (group) => group.category.trim() || group.items.trim()
  );
  if (visibleSkills.length > 0) {
    drawSectionHeading('TECHNICAL SKILLS & CAPABILITIES');

    const skillSize = 9.2;
    const lineHeight = 12.4;

    for (const group of visibleSkills) {
      const catLabel = toPdfSafeText(group.category);
      const prefix = catLabel ? `${catLabel}: ` : '';
      const prefixWidth = prefix ? fontBold.widthOfTextAtSize(prefix, skillSize) : 0;
      const itemsClean = toPdfSafeText(group.items);
      const words = itemsClean ? itemsClean.split(' ') : [];

      ensureSpace(lineHeight);
      if (prefix) {
        page.drawText(prefix, {
          x: MARGIN_X,
          y: cursorY - skillSize,
          size: skillSize,
          font: fontBold,
          color: INK_BLACK,
        });
      }

      // First line shares space after bold category prefix
      let line = '';
      let isFirstLine = true;
      let startX = MARGIN_X + prefixWidth;
      let maxW = Math.max(80, CONTENT_WIDTH - prefixWidth);

      const flushLine = (text: string, xPos: number) => {
        if (!text) return;
        ensureSpace(lineHeight);
        page.drawText(text, {
          x: xPos,
          y: cursorY - skillSize,
          size: skillSize,
          font: fontRegular,
          color: INK_BLACK,
        });
        cursorY -= lineHeight;
      };

      for (const word of words) {
        const candidate = line ? `${line} ${word}` : word;
        if (fontRegular.widthOfTextAtSize(candidate, skillSize) <= maxW) {
          line = candidate;
        } else {
          flushLine(line, startX);
          isFirstLine = false;
          startX = MARGIN_X;
          maxW = CONTENT_WIDTH;
          line = word;
        }
      }

      if (line || isFirstLine) {
        flushLine(line, startX);
      }
      cursorY -= 1.5;
    }
  }

  const pdfBytes = await doc.save();
  const safeBuffer = new Uint8Array(pdfBytes);
  const blob = new Blob([safeBuffer], { type: 'application/pdf' });
  const filename = data.links.pdfFileName.trim() || 'Resume_Syafiq_Abiyyu_Taqi.pdf';

  return { blob, bytes: safeBuffer, filename };
}

export async function downloadResumePdf(data: ResumeData): Promise<void> {
  const { blob, filename } = await buildResumePdfBlob(data);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
