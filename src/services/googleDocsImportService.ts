import { Project, TrimSize } from '../types/project';
import {
  KDPContributorType,
  KDPAiContentType,
  KDPInteriorType,
  KDPPaperType,
  KDPBleed,
  KDPCoverFinish,
  KDPProjectConfig,
} from '../types/kdp';
import { GoogleAuditLogService } from './googleAuditLogService';

export interface GoogleDriveDocSummary {
  id: string;
  name: string;
  modifiedTime: string;
  createdTime?: string;
  webViewLink: string;
  iconLink?: string;
  thumbnailLink?: string;
  ownerName?: string;
  isStudioManaged?: boolean;
}

export interface KdpMappedFields {
  title: string;
  subtitle: string;
  author: string;
  contributorName: string;
  contributorType: KDPContributorType;
  description: string;
  descriptionHtml: string;
  keywords: string[];
  categories: string[];
  trimSize: string;
  pageCount: number;
  paperType: KDPPaperType;
  interiorType: KDPInteriorType;
  bleed: KDPBleed;
  coverFinish: KDPCoverFinish;
  language: string;
  readingAge: string;
  gradeRange: string;
  isPartOfSeries: boolean;
  seriesName: string;
  seriesNumber: string;
  editionNumber: string;
  editionNotes: string;
  aiContentType: KDPAiContentType;
  marketplace: string;
  listPrice: number;
}

export interface KdpImportConfidence {
  title: number;
  subtitle: number;
  author: number;
  description: number;
  keywords: number;
  categories: number;
  overall: number;
}

export interface KdpGoogleDocsImportResult {
  documentId: string;
  docTitle: string;
  docUrl: string;
  detectedSourceType: 'studio_synced_doc' | 'structured_kdp_doc' | 'manuscript_outline' | 'general_doc';
  mappedFields: KdpMappedFields;
  confidence: KdpImportConfidence;
  rawTextPreview: string;
  importedAt: string;
}

export const SAMPLE_GOOGLE_DOC_TEMPLATES: Array<{
  id: string;
  name: string;
  category: string;
  description: string;
  sampleContent: string;
}> = [
  {
    id: 'sample-word-search-80s',
    name: '1980s Pop Culture Word Search & Brain Games',
    category: 'Word Search',
    description: 'Complete KDP metadata doc for retro 1980s themed puzzle book for adults and seniors.',
    sampleContent: `═══════════════════════════════════════════════════════════════════
                    KDP BOOK RECORD
         KDP Book & Puzzle Studio — Official Documentation
═══════════════════════════════════════════════════════════════════

1. BOOK INFORMATION
───────────────────────────────────────────────────────────────────
Title:                  1980s Retro Pop Culture Word Search Puzzle Book
Subtitle:               100 Nostalgic Brain Games, 80s Movies, Music & TV Trivia for Adults and Seniors
Author / Pen Name:      Retro Mind Publishing
Language:               English
Book Type:              Puzzle Book
Format:                 Paperback
Trim Size:              8.5" × 11"
Interior Page Count:    104 pages
Primary Puzzle Type:    Word Search
Difficulty Level:       Medium
Theme / Topic:          1980s Nostalgia & Pop Culture

2. KDP DETAILS & METADATA
───────────────────────────────────────────────────────────────────
Title:                  1980s Retro Pop Culture Word Search Puzzle Book
Subtitle:               100 Nostalgic Brain Games, 80s Movies, Music & TV Trivia for Adults and Seniors
Primary Author:         Retro Mind Publishing
Contributor:            Alex Rivers (Illustrator)
Reading Age:            Adults & Seniors (All Ages)
Grade Range:            General Audience
Series Name:            Decade Nostalgia Puzzle Series
Edition Number:         1
AI Content Disclosure:  Human-created

3. BOOK DESCRIPTION
───────────────────────────────────────────────────────────────────
<p>Travel back to the greatest decade of neon, synthesizer beats, blockbuster classics, and unforgettable memories! <b>1980s Retro Pop Culture Word Search Puzzle Book</b> is packed with over 100 themed puzzles curated specifically for trivia buffs, adults, and seniors who love the 80s.</p>

<p><b>Inside this book you'll discover:</b></p>
<ul>
  <li><b>100 Themed Puzzles:</b> Packed with 80s rock anthems, iconic arcade games, Saturday morning cartoons, and classic blockbuster movies.</li>
  <li><b>Extra Large Easy-to-Read Print:</b> Crisp 20pt typography engineered to reduce eye strain for hours of comfortable solving.</li>
  <li><b>Full Solutions Included:</b> Multi-grid answer keys in the back matter so you never get stuck.</li>
  <li><b>High-Contrast Layouts:</b> Clean black-and-white grids with spacious margins ideal for pencil or highlighter.</li>
</ul>

<p>The perfect gift for birthdays, holidays, retirement, or a relaxing weekend rewind. Grab your copy today!</p>

4. SEARCH KEYWORDS (7 KDP SLOTS)
───────────────────────────────────────────────────────────────────
1. 1980s word search puzzle book for adults
2. retro 80s trivia brain games large print
3. nostalgic eighties music movie word search
4. memory activity book for seniors easy read
5. relaxing large print puzzle book gift
6. 1980s pop culture word find with solutions
7. brain fitness entertainment for adults

5. KDP CATEGORIES
───────────────────────────────────────────────────────────────────
Category 1 (Primary):   Games & Activities / Word & Word Search Puzzles
Category 2 (Secondary): Activity Books / Nostalgia & Pop Culture

8. PRINT SETTINGS (AMAZON KDP SPECIFICATIONS)
───────────────────────────────────────────────────────────────────
Trim Size:              8.5" × 11"
Interior Page Count:    104
Interior Type:          Black & White
Paper Type:             White
Bleed Selection:        No Bleed
Cover Finish:           Matte
Primary Marketplace:    amazon.com
List Price:             $9.99
`,
  },
  {
    id: 'sample-mindful-sudoku',
    name: 'Mindful Sudoku Master Collection — 200 Puzzles',
    category: 'Sudoku',
    description: 'Clean KDP metadata record for large-print relaxing sudoku collection.',
    sampleContent: `═══════════════════════════════════════════════════════════════════
                    KDP BOOK METADATA
═══════════════════════════════════════════════════════════════════

Title:                  Zen Sudoku Master Collection: 200 Mindful Puzzles
Subtitle:               Easy to Hard Number Puzzles for Daily Brain Fitness & Stress Relief
Author / Pen Name:      Zenith Mind Press
Language:               English
Format:                 Paperback
Trim Size:              8.5" × 11"
Interior Page Count:    120 pages
Primary Category:       Games & Activities / Sudoku
Secondary Category:     Self-Help / Stress Management & Relaxation

BOOK DESCRIPTION:
<p>Unplug, unwind, and sharpen your focus with the <b>Zen Sudoku Master Collection</b>. Featuring 200 symmetric 9x9 sudoku grids ranging from gentle warm-ups to satisfying master challenges, this book offers the ultimate brain wellness ritual.</p>
<ul>
  <li><b>200 Handcrafted Grids:</b> Progressively balanced from Easy to Expert.</li>
  <li><b>Single Grid Per Page:</b> Spacious borders with room for notes and candidate penciling.</li>
  <li><b>Complete Solution Keys:</b> Clean 4-per-page answer layouts in the back.</li>
</ul>

SEARCH KEYWORDS:
1. mindful sudoku puzzle book for adults
2. large print sudoku easy to hard
3. daily brain fitness number games
4. stress relief logic puzzles for relaxation
5. symmetric 9x9 grid sudoku collection
6. senior friendly brain training book
7. travel activity book for concentration

PRINT SPECIFICATIONS:
Trim: 8.5" × 11"
Pages: 120
Interior: Black & White
Paper: White
Bleed: No Bleed
Cover: Matte
Price: $8.99
`,
  },
  {
    id: 'sample-kids-adventure',
    name: 'Kids Ultimate Adventure Activity & Maze Book',
    category: 'Activity Book',
    description: 'Vibrant KDP metadata record for children activity & maze book (Ages 6-10).',
    sampleContent: `Title: Space & Jungle Adventure Activity Book for Kids Ages 6-10
Subtitle: 80 Exciting Mazes, Word Puzzles, Dot-to-Dot & Brain Challenges
Author: Little Explorer Studio
Reading Age: 6 - 10 years
Grade Range: 1st - 5th Grade
Category: Children's Books / Activity Books / Mazes & Puzzles
Secondary Category: Activity Books / Interactive Fun

Description:
<p>Blast off into hours of screen-free creative fun! <b>Space & Jungle Adventure Activity Book</b> takes young explorers through galactic mazes, hidden word searches, jungle connect-the-dots, and logic riddles.</p>
<ul>
  <li><b>80+ Fun Activities:</b> Mazes, word searches, spot the difference, and secret codes.</li>
  <li><b>Bold Outlines & Clear Instructions:</b> Perfect for developing motor skills and problem-solving.</li>
  <li><b>Full Color Cover & Glossy Finish:</b> Built tough for little hands and travel.</li>
</ul>

Keywords:
1. activity book for kids ages 6-8 8-10
2. space mazes and puzzle book children
3. screen free travel activity workbook
4. word search for kids with answers
5. fun brain games for boys and girls
6. educational kindergarten first grade puzzles
7. birthday gift activity book for kids

Trim Size: 8.5" × 11"
Interior: Black & White
Paper: White
Cover: Glossy
Price: $7.99
`,
  },
];

export class GoogleDocsImportService {
  /**
   * Extracts clean document ID from any Google Docs URL or raw ID string
   */
  public static extractDocumentId(input: string): string {
    if (!input) return '';
    const trimmed = input.trim();

    // 1. Matches https://docs.google.com/document/d/<ID>/edit...
    const urlMatch = trimmed.match(/\/document\/d\/([a-zA-Z0-9_-]+)/);
    if (urlMatch && urlMatch[1]) {
      return urlMatch[1];
    }

    // 2. Matches drive file URL https://drive.google.com/file/d/<ID>/view
    const driveMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (driveMatch && driveMatch[1]) {
      return driveMatch[1];
    }

    // 3. Matches raw ID (alphanumeric with dashes/underscores, typically 25-50 chars)
    if (/^[a-zA-Z0-9_-]{20,60}$/.test(trimmed)) {
      return trimmed;
    }

    return trimmed;
  }

  /**
   * Fetches recent Google Docs from user's Google Drive
   */
  public static async listRecentGoogleDocs(
    accessToken: string,
    searchQuery: string = '',
    pageSize: number = 25
  ): Promise<GoogleDriveDocSummary[]> {
    const headers = {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    };

    let q = "mimeType='application/vnd.google-apps.document' and trashed=false";
    if (searchQuery && searchQuery.trim()) {
      const sanitized = searchQuery.trim().replace(/['\\]/g, '');
      q += ` and name contains '${sanitized}'`;
    }

    const encodedQ = encodeURIComponent(q);
    const url = `https://www.googleapis.com/drive/v3/files?q=${encodedQ}&fields=files(id,name,modifiedTime,createdTime,webViewLink,iconLink,thumbnailLink,owners,appProperties)&orderBy=modifiedTime desc&pageSize=${pageSize}`;

    const res = await fetch(url, { headers });
    if (!res.ok) {
      let errText = '';
      try {
        const errJson = await res.json();
        errText = errJson?.error?.message || res.statusText;
      } catch {
        errText = res.statusText;
      }
      throw new Error(`Failed to list Google Docs: ${errText} (Status ${res.status})`);
    }

    const data = await res.json();
    const files = data.files || [];

    return files.map((f: any) => ({
      id: f.id,
      name: f.name,
      modifiedTime: f.modifiedTime,
      createdTime: f.createdTime,
      webViewLink: f.webViewLink || `https://docs.google.com/document/d/${f.id}/edit`,
      iconLink: f.iconLink,
      thumbnailLink: f.thumbnailLink,
      ownerName: f.owners?.[0]?.displayName || f.owners?.[0]?.emailAddress,
      isStudioManaged: f.appProperties?.createdByStudio === 'true' || f.name.startsWith('KDP — '),
    }));
  }

  /**
   * Fetches and parses a Google Doc by ID
   */
  public static async fetchAndParseDocument(
    documentId: string,
    accessToken: string
  ): Promise<KdpGoogleDocsImportResult> {
    const cleanId = this.extractDocumentId(documentId);
    if (!cleanId) {
      throw new Error('Please provide a valid Google Doc URL or Document ID.');
    }

    // 1. Fetch from Google Docs API
    const docRes = await fetch(`https://docs.googleapis.com/v1/documents/${cleanId}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (!docRes.ok) {
      let msg = '';
      try {
        const errObj = await docRes.json();
        msg = errObj?.error?.message || docRes.statusText;
      } catch {
        msg = docRes.statusText;
      }
      if (docRes.status === 404) {
        throw new Error(`Google Doc (${cleanId}) was not found. Please verify the link or ID and check permissions.`);
      }
      if (docRes.status === 403) {
        throw new Error(`Permission denied for Google Doc (${cleanId}). Ensure your Google account has access to this file.`);
      }
      throw new Error(`Google Docs API error: ${msg} (Status ${docRes.status})`);
    }

    const docData = await docRes.json();
    const docTitle = docData.title || 'Untitled Document';
    const docUrl = `https://docs.google.com/document/d/${cleanId}/edit`;

    // 2. Extract plain text and structural blocks
    const { fullText, structuralBlocks } = this.extractTextAndStructureFromDoc(docData);

    // 3. Parse and map fields
    const parsed = this.parseDocumentContent(fullText, docTitle, structuralBlocks);

    // 4. Log audit entry
    GoogleAuditLogService.log({
      operation: 'Google Doc Imported',
      result: 'success',
      googleDocumentId: cleanId,
      projectTitle: parsed.mappedFields.title,
      details: `Successfully imported and mapped KDP metadata from "${docTitle}" (${cleanId})`,
    });

    return {
      documentId: cleanId,
      docTitle,
      docUrl,
      detectedSourceType: parsed.detectedSourceType,
      mappedFields: parsed.mappedFields,
      confidence: parsed.confidence,
      rawTextPreview: fullText.slice(0, 1500),
      importedAt: new Date().toISOString(),
    };
  }

  /**
   * Helper to extract plain text and structural headings from Google Docs API JSON
   */
  private static extractTextAndStructureFromDoc(docData: any): {
    fullText: string;
    structuralBlocks: Array<{ text: string; style?: string; isBullet?: boolean }>;
  } {
    let fullText = '';
    const structuralBlocks: Array<{ text: string; style?: string; isBullet?: boolean }> = [];

    const content = docData.body?.content || [];
    for (const elem of content) {
      if (elem.paragraph) {
        const p = elem.paragraph;
        const style = p.paragraphStyle?.namedStyleType || 'NORMAL_TEXT';
        const isBullet = Boolean(p.bullet);
        let pText = '';

        if (p.elements) {
          for (const pe of p.elements) {
            if (pe.textRun?.content) {
              pText += pe.textRun.content;
            }
          }
        }

        fullText += pText;
        if (pText.trim()) {
          structuralBlocks.push({ text: pText.trim(), style, isBullet });
        }
      } else if (elem.table) {
        // Parse table cells
        for (const row of elem.table.tableRows || []) {
          for (const cell of row.tableCells || []) {
            for (const cElem of cell.content || []) {
              if (cElem.paragraph?.elements) {
                for (const pe of cElem.paragraph.elements) {
                  if (pe.textRun?.content) {
                    fullText += pe.textRun.content;
                    if (pe.textRun.content.trim()) {
                      structuralBlocks.push({ text: pe.textRun.content.trim(), style: 'TABLE_CELL' });
                    }
                  }
                }
              }
            }
          }
        }
      }
    }

    return { fullText, structuralBlocks };
  }

  /**
   * Parses raw document text content into mapped KDP Studio fields
   */
  public static parseDocumentContent(
    text: string,
    fallbackTitle: string = 'Untitled Book',
    structuralBlocks: Array<{ text: string; style?: string; isBullet?: boolean }> = []
  ): {
    mappedFields: KdpMappedFields;
    confidence: KdpImportConfidence;
    detectedSourceType: 'studio_synced_doc' | 'structured_kdp_doc' | 'manuscript_outline' | 'general_doc';
  } {
    const isStudioDoc =
      text.includes('KDP BOOK RECORD') ||
      text.includes('KDP Book & Puzzle Studio') ||
      text.includes('1. BOOK INFORMATION');

    const lines = text.split('\n').map(l => l.trim());

    // Confidence tracking
    const confidence: KdpImportConfidence = {
      title: 0,
      subtitle: 0,
      author: 0,
      description: 0,
      keywords: 0,
      categories: 0,
      overall: 0,
    };

    // 1. TITLE EXTRACTION
    let title = '';
    // Look for explicit "Title: ..." pattern
    const titleMatch = text.match(/(?:^|\n)(?:Title|Book Title|Project Name|TITLE)\s*[:：\-]\s*([^\n\r]+)/i);
    if (titleMatch && titleMatch[1]?.trim()) {
      title = titleMatch[1].trim();
      confidence.title = 95;
    } else {
      // Check structural headings
      const titleBlock = structuralBlocks.find(
        b => b.style === 'TITLE' || (b.style === 'HEADING_1' && b.text.length < 150)
      );
      if (titleBlock && titleBlock.text.trim()) {
        title = titleBlock.text.replace(/^[#\s]+/, '').trim();
        confidence.title = 85;
      } else {
        // Fallback to doc title, stripping prefix "KDP — "
        title = fallbackTitle.replace(/^KDP\s*[—–-]\s*/i, '').trim();
        confidence.title = 60;
      }
    }
    // Clean up trailing punctuation / quotes
    title = title.replace(/^["']|["']$/g, '').trim();

    // 2. SUBTITLE EXTRACTION
    let subtitle = '';
    const subtitleMatch = text.match(/(?:^|\n)(?:Subtitle|Sub-title|SUBTITLE)\s*[:：\-]\s*([^\n\r]+)/i);
    if (subtitleMatch && subtitleMatch[1]?.trim()) {
      subtitle = subtitleMatch[1].trim();
      confidence.subtitle = 95;
    } else {
      const subBlock = structuralBlocks.find(b => b.style === 'SUBTITLE');
      if (subBlock && subBlock.text.trim()) {
        subtitle = subBlock.text.trim();
        confidence.subtitle = 80;
      } else {
        // Check if title has colon separating subtitle (e.g. "Title: Subtitle")
        if (title.includes(':')) {
          const parts = title.split(':');
          title = parts[0].trim();
          subtitle = parts.slice(1).join(':').trim();
          confidence.subtitle = 75;
        }
      }
    }
    subtitle = subtitle.replace(/^["']|["']$/g, '').trim();
    if (subtitle.toLowerCase() === 'n/a' || subtitle.toLowerCase() === 'none') {
      subtitle = '';
    }

    // 3. AUTHOR / CONTRIBUTOR EXTRACTION
    let author = '';
    let contributorName = '';
    let contributorType: KDPContributorType = 'Author';

    const authorMatch = text.match(
      /(?:^|\n)(?:Author|Primary Author|Author \/ Pen Name|Pen Name|By|Written By|Creator)\s*[:：\-]\s*([^\n\r]+)/i
    );
    if (authorMatch && authorMatch[1]?.trim()) {
      author = authorMatch[1].trim().replace(/^by\s+/i, '');
      confidence.author = 95;
    } else {
      // Check for "By [Name]" in structural blocks
      const byLine = structuralBlocks.find(b => /^by\s+[a-zA-Z\s.-]{2,40}$/i.test(b.text));
      if (byLine) {
        author = byLine.text.replace(/^by\s+/i, '').trim();
        confidence.author = 75;
      } else {
        author = 'Independent Creator';
        confidence.author = 40;
      }
    }

    const contributorMatch = text.match(/(?:^|\n)(?:Contributor|Contributors|Illustrator|Editor)\s*[:：\-]\s*([^\n\r]+)/i);
    if (contributorMatch && contributorMatch[1]?.trim()) {
      const rawC = contributorMatch[1].trim();
      if (!rawC.toLowerCase().includes('none') && rawC.toLowerCase() !== 'n/a') {
        contributorName = rawC;
        if (rawC.toLowerCase().includes('illustrat')) contributorType = 'Illustrator';
        else if (rawC.toLowerCase().includes('edit')) contributorType = 'Editor';
        else if (rawC.toLowerCase().includes('translat')) contributorType = 'Translator';
        else contributorType = 'Other';
      }
    }

    // 4. DESCRIPTION EXTRACTION
    let description = '';
    let descriptionHtml = '';

    // Search between description header and next major section
    const descSectionMatch = text.match(
      /(?:3\.\s*BOOK DESCRIPTION|BOOK DESCRIPTION|Description|Book Description|About (?:the|this) Book|Synopsis)\s*[:：\n═─\-]+\s*([\s\S]+?)(?=(?:\n\s*(?:4\.\s*SEARCH KEYWORDS|SEARCH KEYWORDS|Keywords|5\.\s*KDP CATEGORIES|Categories|PRINT SETTINGS|PUZZLE INFORMATION|\={3,}|\-{3,}|\n\n\n\n)|$))/i
    );

    if (descSectionMatch && descSectionMatch[1]?.trim()) {
      description = descSectionMatch[1].trim();
      confidence.description = 95;
    } else {
      // Look for a multi-paragraph block that isn't key-value specs
      const paragraphs = text.split(/\n\s*\n/).filter(p => {
        const clean = p.trim();
        return (
          clean.length > 80 &&
          !clean.includes('═════') &&
          !clean.includes('Project ID:') &&
          !clean.startsWith('1.') &&
          !clean.startsWith('Title:')
        );
      });
      if (paragraphs.length > 0) {
        description = paragraphs.slice(0, 3).join('\n\n');
        confidence.description = 70;
      } else {
        description = `Engaging, beautifully formatted book crafted for Kindle Direct Publishing. Features high-quality interior layouts, verified answers, and clean margins.`;
        confidence.description = 45;
      }
    }

    // Clean description & format HTML
    description = description.replace(/^[:\-\s]+/, '').trim();
    if (description.includes('<p>') || description.includes('<b>') || description.includes('<ul>')) {
      descriptionHtml = description;
      description = description.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    } else {
      // Auto convert paragraphs and bullets to clean KDP HTML
      const pBlocks = description.split(/\n\s*\n/);
      descriptionHtml = pBlocks
        .map(b => {
          const trimmedB = b.trim();
          if (trimmedB.startsWith('•') || trimmedB.startsWith('-') || trimmedB.startsWith('*')) {
            const listItems = trimmedB
              .split('\n')
              .map(li => `  <li>${li.replace(/^[•\-*]\s*/, '').trim()}</li>`)
              .join('\n');
            return `<ul>\n${listItems}\n</ul>`;
          }
          return `<p>${trimmedB.replace(/\n/g, '<br/>')}</p>`;
        })
        .join('\n\n');
    }

    // 5. KEYWORDS EXTRACTION (7 KDP SLOTS)
    const keywords: string[] = [];
    const kwSectionMatch = text.match(
      /(?:4\.\s*SEARCH KEYWORDS|SEARCH KEYWORDS|Keywords|Search Keywords|7 KDP Slots|Tags)\s*[:：\n═─\-]+\s*([\s\S]+?)(?=(?:\n\s*(?:5\.\s*KDP CATEGORIES|Categories|6\.\s*PUZZLE|PRINT SETTINGS|\={3,}|\-{3,}|\n\n\n\n)|$))/i
    );

    if (kwSectionMatch && kwSectionMatch[1]?.trim()) {
      const kwBlock = kwSectionMatch[1].trim();
      const kwLines = kwBlock.split('\n');

      for (const line of kwLines) {
        const clean = line
          .replace(/^\d+[\.\)]\s*/, '') // Remove "1. ", "2) "
          .replace(/^[•\-*]\s*/, '') // Remove bullets
          .replace(/["'\[\]]/g, '') // Remove quotes and brackets
          .trim();

        if (clean && clean.length >= 3 && !clean.toLowerCase().startsWith('box ') && !clean.includes('─')) {
          // If comma separated on one line
          if (clean.includes(',') && !clean.includes('—')) {
            const parts = clean.split(',').map(p => p.trim());
            for (const p of parts) {
              if (p && p.length >= 3 && keywords.length < 7 && !keywords.includes(p)) {
                keywords.push(p.slice(0, 50));
              }
            }
          } else {
            if (keywords.length < 7 && !keywords.includes(clean)) {
              keywords.push(clean.slice(0, 50));
            }
          }
        }
      }
      confidence.keywords = keywords.length >= 5 ? 95 : 80;
    } else {
      // Look for any comma separated keyword line in text
      const inlineKwMatch = text.match(/(?:Keywords|Tags)\s*[:：\-]\s*([^\n\r]+)/i);
      if (inlineKwMatch && inlineKwMatch[1]) {
        const parts = inlineKwMatch[1].split(',').map(s => s.trim().slice(0, 50));
        keywords.push(...parts.filter(p => p.length >= 3).slice(0, 7));
        confidence.keywords = 75;
      }
    }

    // Pad to 7 slots
    while (keywords.length < 7) {
      const defaultSlots = [
        `${title} puzzle book`,
        `large print activity book for adults`,
        `relaxing brain games collection`,
        `gift for seniors and adults`,
        `mind fitness entertainment`,
        `high contrast puzzle collection`,
        `daily activity book with solutions`,
      ];
      const nextKw = defaultSlots[keywords.length];
      if (!keywords.includes(nextKw)) {
        keywords.push(nextKw);
      } else {
        keywords.push(`brain training puzzle collection #${keywords.length + 1}`);
      }
    }

    // 6. CATEGORY EXTRACTION
    const categories: string[] = [];
    const catSectionMatch = text.match(
      /(?:5\.\s*KDP CATEGORIES|KDP CATEGORIES|Categories|Category|Primary Category|Browse Node|BISAC)\s*[:：\n═─\-]+\s*([\s\S]+?)(?=(?:\n\s*(?:6\.\s*PUZZLE|PRINT SETTINGS|RIGHTS|\={3,}|\-{3,}|\n\n\n\n)|$))/i
    );

    if (catSectionMatch && catSectionMatch[1]?.trim()) {
      const catLines = catSectionMatch[1].trim().split('\n');
      for (const line of catLines) {
        const clean = line
          .replace(/^(?:Category\s*\d*|Primary|Secondary)\s*\(.*?\)\s*[:：\-]\s*/i, '')
          .replace(/^(?:Category\s*\d*|Primary|Secondary)\s*[:：\-]\s*/i, '')
          .replace(/^\d+[\.\)]\s*/, '')
          .replace(/^[•\-*]\s*/, '')
          .replace(/\[.*?\]/g, '') // remove AI tags
          .trim();

        if (
          clean &&
          clean.length >= 4 &&
          !clean.startsWith('*') &&
          !clean.includes('═') &&
          !clean.includes('─') &&
          categories.length < 3
        ) {
          if (!categories.includes(clean)) {
            categories.push(clean);
          }
        }
      }
      confidence.categories = categories.length > 0 ? 95 : 60;
    } else {
      const inlineCat = text.match(/(?:Category|Primary Category|Genre)\s*[:：\-]\s*([^\n\r]+)/i);
      if (inlineCat && inlineCat[1]?.trim()) {
        categories.push(inlineCat[1].trim());
        confidence.categories = 80;
      }
    }

    if (categories.length === 0) {
      if (title.toLowerCase().includes('sudoku')) {
        categories.push('Games & Activities / Sudoku');
        categories.push('Activity Books / General');
      } else if (title.toLowerCase().includes('word search') || title.toLowerCase().includes('word find')) {
        categories.push('Games & Activities / Word & Word Search Puzzles');
        categories.push('Activity Books / General');
      } else if (title.toLowerCase().includes('kids') || title.toLowerCase().includes('children')) {
        categories.push("Children's Books / Activity Books / Mazes & Puzzles");
        categories.push("Children's Books / Games & Activities");
      } else {
        categories.push('Games & Activities / Puzzles');
        categories.push('Activity Books / General');
      }
    }

    // 7. PRINT & OTHER KDP SETTINGS
    let trimSize = '8.5" × 11"';
    const trimMatch = text.match(/(?:Trim Size|Trim|Size)\s*[:：\-]\s*([^\n\r]+)/i);
    if (trimMatch && trimMatch[1]?.trim()) {
      const rawTrim = trimMatch[1].trim();
      if (rawTrim.includes('6') && rawTrim.includes('9')) trimSize = '6" × 9"';
      else if (rawTrim.includes('8.25')) trimSize = '8.25" × 6"';
      else if (rawTrim.includes('8.5') && rawTrim.includes('8.5')) trimSize = '8.5" × 8.5"';
      else if (rawTrim.includes('7') && rawTrim.includes('10')) trimSize = '7" × 10"';
      else trimSize = '8.5" × 11"';
    }

    let pageCount = 80;
    const pageMatch = text.match(/(?:Interior Page Count|Page Count|Total Pages|Pages)\s*[:：\-]\s*(\d+)/i);
    if (pageMatch && pageMatch[1]) {
      const parsedP = parseInt(pageMatch[1], 10);
      if (parsedP >= 24 && parsedP <= 800) {
        pageCount = parsedP;
      }
    }

    let paperType: KDPPaperType = 'White';
    if (/Cream/i.test(text)) paperType = 'Cream';

    let interiorType: KDPInteriorType = 'Black & White';
    if (/Premium Color/i.test(text)) interiorType = 'Premium Color';
    else if (/Standard Color|Color/i.test(text)) interiorType = 'Standard Color';

    let bleed: KDPBleed = 'No Bleed';
    if (/\bBleed\b/i.test(text) && !/No Bleed/i.test(text)) bleed = 'Bleed';

    let coverFinish: KDPCoverFinish = 'Matte';
    if (/Glossy/i.test(text)) coverFinish = 'Glossy';

    let language = 'English';
    const langMatch = text.match(/Language\s*[:：\-]\s*([^\n\r]+)/i);
    if (langMatch && langMatch[1]?.trim()) {
      language = langMatch[1].trim();
    }

    let readingAge = 'Adults & Seniors (All Ages)';
    const ageMatch = text.match(/Reading Age\s*[:：\-]\s*([^\n\r]+)/i);
    if (ageMatch && ageMatch[1]?.trim()) {
      readingAge = ageMatch[1].trim();
    }

    let gradeRange = 'General Audience';
    const gradeMatch = text.match(/Grade Range\s*[:：\-]\s*([^\n\r]+)/i);
    if (gradeMatch && gradeMatch[1]?.trim()) {
      gradeRange = gradeMatch[1].trim();
    }

    let isPartOfSeries = false;
    let seriesName = '';
    let seriesNumber = '';
    const seriesMatch = text.match(/Series Name\s*[:：\-]\s*([^\n\r]+)/i);
    if (seriesMatch && seriesMatch[1]?.trim() && seriesMatch[1].trim().toLowerCase() !== 'none') {
      isPartOfSeries = true;
      seriesName = seriesMatch[1].trim();
    }
    const seriesNumMatch = text.match(/Series Number\s*[:：\-]\s*([^\n\r]+)/i);
    if (seriesNumMatch && seriesNumMatch[1]?.trim()) {
      seriesNumber = seriesNumMatch[1].trim();
    }

    let editionNumber = '1';
    const edMatch = text.match(/Edition Number\s*[:：\-]\s*([^\n\r]+)/i);
    if (edMatch && edMatch[1]?.trim()) {
      editionNumber = edMatch[1].trim();
    }

    let editionNotes = '';
    const edNotesMatch = text.match(/Edition Notes\s*[:：\-]\s*([^\n\r]+)/i);
    if (edNotesMatch && edNotesMatch[1]?.trim()) {
      editionNotes = edNotesMatch[1].trim();
    }

    let aiContentType: KDPAiContentType = 'Human-created';
    if (/AI-generated/i.test(text)) aiContentType = 'AI-generated';
    else if (/AI-assisted/i.test(text)) aiContentType = 'AI-assisted';

    let marketplace = 'amazon.com';
    const marketMatch = text.match(/(?:Marketplace|Primary Marketplace)\s*[:：\-]\s*([^\n\r]+)/i);
    if (marketMatch && marketMatch[1]?.trim()) {
      marketplace = marketMatch[1].trim();
    }

    let listPrice = 9.99;
    const priceMatch = text.match(/(?:List Price|Price)\s*[:：\-]\s*\$?([0-9]+\.?[0-9]*)/i);
    if (priceMatch && priceMatch[1]) {
      const p = parseFloat(priceMatch[1]);
      if (p > 0) listPrice = p;
    }

    // Calculate overall confidence score
    confidence.overall = Math.round(
      (confidence.title * 0.25 +
        confidence.subtitle * 0.15 +
        confidence.author * 0.15 +
        confidence.description * 0.2 +
        confidence.keywords * 0.15 +
        confidence.categories * 0.1)
    );

    let detectedSourceType: 'studio_synced_doc' | 'structured_kdp_doc' | 'manuscript_outline' | 'general_doc' =
      'general_doc';
    if (isStudioDoc) {
      detectedSourceType = 'studio_synced_doc';
    } else if (confidence.overall >= 80) {
      detectedSourceType = 'structured_kdp_doc';
    } else if (text.length > 500) {
      detectedSourceType = 'manuscript_outline';
    }

    return {
      mappedFields: {
        title,
        subtitle,
        author,
        contributorName,
        contributorType,
        description,
        descriptionHtml,
        keywords: keywords.slice(0, 7),
        categories: categories.slice(0, 2),
        trimSize,
        pageCount,
        paperType,
        interiorType,
        bleed,
        coverFinish,
        language,
        readingAge,
        gradeRange,
        isPartOfSeries,
        seriesName,
        seriesNumber,
        editionNumber,
        editionNotes,
        aiContentType,
        marketplace,
        listPrice,
      },
      confidence,
      detectedSourceType,
    };
  }

  /**
   * Applies the mapped fields directly to a target Project's KDP configuration and metadata
   */
  public static applyMappedFieldsToProject(
    project: Project,
    mapped: KdpMappedFields,
    docInfo?: { documentId?: string; docUrl?: string }
  ): Project {
    const existingConfig = project.kdpConfig || ({} as any);
    const existingMeta = project.metadata || {};

    const updatedConfig: KDPProjectConfig = {
      ...existingConfig,
      bookId: project.id,
      title: mapped.title,
      subtitle: mapped.subtitle,
      authorName: mapped.author,
      contributorName: mapped.contributorName,
      contributorType: mapped.contributorType,
      description: mapped.descriptionHtml || mapped.description,
      keywords: mapped.keywords,
      categories: mapped.categories,
      trimSize: mapped.trimSize,
      pageCount: mapped.pageCount || project.pageCount || 80,
      paperType: mapped.paperType,
      interiorType: mapped.interiorType,
      bleed: mapped.bleed,
      coverFinish: mapped.coverFinish,
      language: mapped.language,
      readingAge: mapped.readingAge,
      gradeRange: mapped.gradeRange,
      isPartOfSeries: mapped.isPartOfSeries,
      seriesName: mapped.seriesName,
      seriesNumber: mapped.seriesNumber,
      editionNumber: mapped.editionNumber,
      editionNotes: mapped.editionNotes,
      aiContentType: mapped.aiContentType,
      marketplace: mapped.marketplace,
      metadataApprovalStatus: 'APPROVED', // One-tap confirmation marks as approved!
      publicationStatus: 'METADATA_READY',
      updatedAt: new Date().toISOString(),
    };

    const trimObj: TrimSize = {
      id: mapped.trimSize.replace(/[^a-zA-Z0-9.]/g, ''),
      name: mapped.trimSize,
      width: mapped.trimSize.includes('6" × 9"') ? 6 : 8.5,
      height: mapped.trimSize.includes('6" × 9"') ? 9 : 11,
      category: mapped.trimSize.includes('6" × 9"') ? 'Standard' : 'Large',
      isPopular: true,
    };

    const updatedProject: Project = {
      ...project,
      name: mapped.title || project.name,
      description: mapped.description,
      pageCount: mapped.pageCount || project.pageCount || 80,
      updatedAt: new Date().toISOString(),
      metadata: {
        ...existingMeta,
        subtitle: mapped.subtitle,
        author: mapped.author,
        category: mapped.categories[0] || existingMeta.category || 'Puzzle Book',
        keywords: mapped.keywords,
        language: mapped.language,
        seriesName: mapped.seriesName,
        edition: mapped.editionNumber,
      },
      kdpSettings: {
        trimSize: trimObj,
        pageCount: mapped.pageCount || project.pageCount || 80,
        paperType: mapped.paperType === 'Color-compatible option' ? 'White' : mapped.paperType,
        bleed: mapped.bleed,
        orientation: 'Portrait',
        margins: project.kdpSettings?.margins || { top: 0.5, bottom: 0.5, left: 0.5, right: 0.5 },
        spineWidthInches: project.kdpSettings?.spineWidthInches || 0.18,
        coverWidthInches: project.kdpSettings?.coverWidthInches || 17.43,
        coverHeightInches: project.kdpSettings?.coverHeightInches || 11.25,
      },
      kdpConfig: updatedConfig,
      googleIntegration: docInfo?.documentId
        ? {
            googleDocumentId: docInfo.documentId,
            googleDocUrl: docInfo.docUrl || `https://docs.google.com/document/d/${docInfo.documentId}/edit`,
            googleLastSyncedAt: new Date().toISOString(),
            googleSyncStatus: 'synced',
            googleCreatedByStudio: false,
          }
        : project.googleIntegration,
    };

    return updatedProject;
  }
}
