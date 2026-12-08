const axios = require('axios');

function loadOptional(name) {
  try {
    return require(name);
  } catch {
    return null;
  }
}

/**
 * Extract plain readable text from uploaded files (PDF, DOCX, TXT/MD, CSV, JSON) or URLs.
 */
async function extractTextFromBuffer(buffer, { fileName = '', mimeType = '' } = {}) {
  const lower = String(fileName || '').toLowerCase();
  const mime = String(mimeType || '').toLowerCase();

  if (lower.endsWith('.pdf') || mime.includes('pdf')) {
    const pdfParseModule = loadOptional('pdf-parse');
    if (!pdfParseModule) throw new Error('PDF parser (pdf-parse) is not installed');
    if (typeof pdfParseModule === 'function') {
      const parsed = await pdfParseModule(buffer);
      return cleanText(parsed?.text || '');
    }
    if (pdfParseModule && typeof pdfParseModule.PDFParse === 'function') {
      const parser = new pdfParseModule.PDFParse({ data: buffer });
      try {
        const result = await parser.getText();
        return cleanText(result?.text || '');
      } finally {
        if (typeof parser.destroy === 'function') {
          await parser.destroy().catch(() => {});
        }
      }
    }
    throw new Error('PDF parser is unavailable');
  }

  if (lower.endsWith('.docx') || mime.includes('wordprocessingml')) {
    const mammoth = loadOptional('mammoth');
    if (!mammoth) throw new Error('DOCX parser (mammoth) is not installed');
    const result = await mammoth.extractRawText({ buffer });
    return cleanText(result?.value || '');
  }

  const raw = buffer.toString('utf8');

  if (lower.endsWith('.json') || mime.includes('json')) {
    try {
      const parsed = JSON.parse(raw);
      return cleanText(flattenJsonToReadableText(parsed));
    } catch {
      return cleanText(raw);
    }
  }

  if (lower.endsWith('.csv') || mime.includes('csv')) {
    return cleanText(csvToReadableText(raw));
  }

  return cleanText(raw);
}

async function extractTextFromUrl(url) {
  const response = await axios.get(url, {
    timeout: 15000,
    headers: { 'User-Agent': 'CollegeAIAssistant-KnowledgeBot/1.0' },
  });
  const html = typeof response.data === 'string' ? response.data : JSON.stringify(response.data);
  const cheerio = loadOptional('cheerio');
  if (cheerio) {
    const $ = cheerio.load(html);
    $('script, style, nav, footer, noscript, iframe, svg').remove();
    const title = $('title').text().trim();
    const bodyText = $('main, article, body').first().text() || $.text();
    return {
      title: title || url,
      text: cleanText(bodyText),
    };
  }
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const stripped = html
    .replace(/<(script|style|nav|footer|noscript|iframe|svg)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  return {
    title: titleMatch ? titleMatch[1].trim() : url,
    text: cleanText(stripped),
  };
}

function csvToReadableText(csvText) {
  const lines = String(csvText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return '';
  const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
  if (lines.length === 1) return lines[0];

  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    const pairs = headers.map((h, idx) => `${h || `Col${idx + 1}`}: ${cols[idx] || ''}`);
    rows.push(pairs.join(' | '));
  }
  return rows.join('\n');
}

function flattenJsonToReadableText(value, prefix = '') {
  if (value === null || value === undefined) return '';
  if (typeof value !== 'object') return String(value);
  if (Array.isArray(value)) {
    return value.map((item, idx) => flattenJsonToReadableText(item, prefix ? `${prefix}[${idx}]` : '')).join('\n\n');
  }
  return Object.entries(value)
    .map(([k, v]) => {
      if (typeof v === 'object' && v !== null) {
        return `${prefix ? `${prefix}.` : ''}${k}:\n${flattenJsonToReadableText(v, '')}`;
      }
      return `${prefix ? `${prefix}.` : ''}${k}: ${v}`;
    })
    .join('\n');
}

function cleanText(text) {
  return String(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Paragraph & sentence-aware overlapping text chunker for RAG indexing.
 */
function chunkText(text, { chunkSize = 900, overlap = 150 } = {}) {
  const normalized = cleanText(text);
  if (!normalized) return [];

  const paragraphs = normalized.split(/\n{2,}/);
  const chunks = [];
  let current = '';

  const pushChunk = (content) => {
    const trimmed = content.trim();
    if (trimmed.length > 0) {
      chunks.push({
        chunkIndex: chunks.length,
        content: trimmed,
      });
    }
  };

  for (const para of paragraphs) {
    if (para.length > chunkSize) {
      // Split oversized paragraph by sentence or fixed window
      if (current) {
        pushChunk(current);
        current = '';
      }
      const sentences = para.match(/[^.!?]+[.!?]*\s*/g) || [para];
      let sub = '';
      for (const sent of sentences) {
        if ((sub + sent).length > chunkSize && sub) {
          pushChunk(sub);
          const tail = sub.slice(Math.max(0, sub.length - overlap));
          sub = (tail + ' ' + sent).trim();
        } else {
          sub = (sub ? sub + ' ' : '') + sent.trim();
        }
      }
      if (sub) {
        pushChunk(sub);
      }
      continue;
    }

    if ((current + '\n\n' + para).length > chunkSize && current) {
      pushChunk(current);
      const tail = current.slice(Math.max(0, current.length - overlap));
      current = (tail + '\n\n' + para).trim();
    } else {
      current = current ? `${current}\n\n${para}` : para;
    }
  }

  if (current) {
    pushChunk(current);
  }

  return chunks;
}

module.exports = {
  extractTextFromBuffer,
  extractTextFromUrl,
  chunkText,
  cleanText,
};
