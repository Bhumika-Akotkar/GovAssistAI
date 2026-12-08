const { dbService } = require('../DatabaseService');
const { extractTextFromBuffer, extractTextFromUrl, chunkText } = require('./DocumentParser');
const { embeddingService, cosineSimilarity } = require('./EmbeddingService');

const STOP_WORDS = new Set([
  'the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'for', 'to', 'of',
  'in', 'with', 'how', 'what', 'when', 'where', 'can', 'do', 'does', 'i', 'me',
  'my', 'tell', 'about', 'please', 'college', 'are', 'you', 'your', 'this', 'that',
]);

function normalizeStem(word) {
  return String(word || '')
    .toLowerCase()
    .replace(/(ies)$/i, 'y')
    .replace(/(ing|ed|es|s)$/i, '');
}

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

function keywordScore(queryTokens, content, title = '', rawQuery = '') {
  if (queryTokens.length === 0) return 0;
  const hay = `${title} ${content}`.toLowerCase();
  const titleLower = String(title || '').toLowerCase();
  let hits = 0;
  for (const token of queryTokens) {
    const stem = normalizeStem(token);
    if (hay.includes(token) || (stem.length >= 3 && hay.includes(stem))) {
      hits += titleLower.includes(token) ? 1.25 : 1;
    }
  }
  const base = Math.min(1, hits / queryTokens.length);
  const phraseBonus = rawQuery && rawQuery.length >= 4 && hay.includes(rawQuery.toLowerCase()) ? 0.2 : 0;
  return Math.min(1, base + phraseBonus);
}

class KnowledgeService {
  constructor() {
    this.pgvectorChecked = false;
    this.pgvectorAvailable = false;
  }

  async ensurePgVector() {
    if (this.pgvectorChecked) return this.pgvectorAvailable;
    this.pgvectorChecked = true;
    try {
      await dbService.prisma.$executeRawUnsafe('CREATE EXTENSION IF NOT EXISTS vector;');
      this.pgvectorAvailable = true;
    } catch {
      this.pgvectorAvailable = false;
    }
    return this.pgvectorAvailable;
  }

  async listDocuments({ category } = {}) {
    const where = category && category !== 'all' ? { category } : {};
    return dbService.prisma.knowledgeDocument.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        category: true,
        sourceType: true,
        sourceUrl: true,
        fileName: true,
        status: true,
        chunkCount: true,
        metadata: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async getDocument(id) {
    return dbService.prisma.knowledgeDocument.findUnique({
      where: { id },
      include: { chunks: { orderBy: { chunkIndex: 'asc' }, take: 50 } },
    });
  }

  async deleteDocument(id) {
    return dbService.prisma.knowledgeDocument.delete({ where: { id } });
  }

  async ingestDocument({
    title,
    category = 'general',
    sourceType = 'manual',
    sourceUrl = null,
    fileName = null,
    mimeType = '',
    buffer = null,
    text = '',
    metadata = {},
  }) {
    let rawContent = String(text || '').trim();
    let resolvedTitle = String(title || '').trim();

    if (buffer) {
      rawContent = await extractTextFromBuffer(buffer, { fileName, mimeType });
      if (!resolvedTitle) resolvedTitle = fileName || 'Uploaded Document';
    } else if (sourceType === 'url' && sourceUrl) {
      const scraped = await extractTextFromUrl(sourceUrl);
      rawContent = scraped.text;
      if (!resolvedTitle) resolvedTitle = scraped.title || sourceUrl;
    }

    if (!resolvedTitle) resolvedTitle = 'College Knowledge Entry';
    if (!rawContent) {
      throw new Error('Document contains no readable text content.');
    }

    const chunks = chunkText(rawContent, { chunkSize: 900, overlap: 150 });
    const embeddings = await embeddingService.embedBatch(chunks.map((c) => c.content));

    const doc = await dbService.prisma.knowledgeDocument.create({
      data: {
        title: resolvedTitle,
        category: category || 'general',
        sourceType,
        sourceUrl,
        fileName,
        rawContent,
        status: 'indexed',
        chunkCount: chunks.length,
        metadata: {
          ...metadata,
          hasEmbeddings: embeddings.some((e) => e.length > 0),
        },
        chunks: {
          create: chunks.map((c, idx) => ({
            chunkIndex: c.chunkIndex,
            content: c.content,
            metadata: { title: resolvedTitle, category },
            embedding: embeddings[idx] || [],
          })),
        },
      },
      include: {
        _count: { select: { chunks: true } },
      },
    });

    return doc;
  }

  /**
   * Hybrid semantic + keyword retrieval across KnowledgeChunks.
   */
  async searchKnowledge(query, { category = null, topK = 5 } = {}) {
    const cleanQuery = String(query || '').trim();
    if (!cleanQuery) return [];

    const queryTokens = tokenize(cleanQuery);
    const whereDoc = { status: 'indexed' };
    if (category && category !== 'all') {
      whereDoc.category = category;
    }

    let chunks = [];
    try {
      chunks = await dbService.prisma.knowledgeChunk.findMany({
        where: { document: whereDoc },
        include: {
          document: {
            select: { id: true, title: true, category: true, sourceType: true, sourceUrl: true },
          },
        },
        take: 600,
      });
    } catch (err) {
      console.error('[KnowledgeService] searchKnowledge query failed:', err.message);
      return [];
    }

    if (chunks.length === 0) return [];

    const hasAnyEmbeddings = chunks.some(
      (c) => Array.isArray(c.embedding) && c.embedding.length > 0
    );
    const queryEmbedding = hasAnyEmbeddings
      ? await embeddingService.embedQuery(cleanQuery)
      : [];

    const scored = chunks.map((chunk) => {
      const kw = keywordScore(
        queryTokens,
        chunk.content,
        chunk.document?.title || '',
        cleanQuery
      );
      const vec =
        queryEmbedding.length > 0 && Array.isArray(chunk.embedding) && chunk.embedding.length > 0
          ? Math.max(0, cosineSimilarity(queryEmbedding, chunk.embedding))
          : 0;

      // Hybrid score: weighted combination if embeddings exist, otherwise keyword score
      const score = queryEmbedding.length > 0 && chunk.embedding?.length > 0
        ? vec * 0.65 + kw * 0.35
        : kw;

      return {
        chunkId: chunk.id,
        documentId: chunk.document?.id,
        title: chunk.document?.title || 'College Knowledge',
        category: chunk.document?.category || 'general',
        sourceType: chunk.document?.sourceType || 'manual',
        sourceUrl: chunk.document?.sourceUrl || null,
        chunkIndex: chunk.chunkIndex,
        content: chunk.content,
        score: Number(score.toFixed(4)),
        keywordScore: Number(kw.toFixed(4)),
        vectorScore: Number(vec.toFixed(4)),
      };
    });

    const filtered = scored
      .filter((item) => item.score > 0.05)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);

    // Fallback to top keyword matches if strict threshold returned nothing
    if (filtered.length === 0 && scored.length > 0) {
      return scored.sort((a, b) => b.score - a.score).slice(0, Math.min(3, topK));
    }
    return filtered;
  }
}

const knowledgeService = new KnowledgeService();
module.exports = { KnowledgeService, knowledgeService, tokenize, keywordScore };
