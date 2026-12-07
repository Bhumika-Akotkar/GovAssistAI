const { OpenAI } = require('openai');

class EmbeddingService {
  constructor() {
    const apiKey = process.env.EMBEDDING_API_KEY || process.env.OPENAI_API_KEY || process.env.OPENROUTER_API_KEY;
    const baseURL = process.env.EMBEDDING_BASE_URL || (
      !process.env.OPENAI_API_KEY && process.env.OPENROUTER_API_KEY
        ? 'https://openrouter.ai/api/v1'
        : undefined
    );

    this.model = process.env.EMBEDDING_MODEL || 'text-embedding-3-small';
    this.enabled = Boolean(apiKey);
    this.client = this.enabled ? new OpenAI({ apiKey, ...(baseURL ? { baseURL } : {}) }) : null;
  }

  /**
   * Generate a vector embedding for a single string or array of strings.
   * Gracefully returns empty array(s) if embedding API is unavailable so RAG
   * falls back to PostgreSQL keyword/BM25 hybrid search without failing ingestion.
   */
  async embedBatch(texts) {
    if (!Array.isArray(texts) || texts.length === 0) return [];
    if (!this.client) return texts.map(() => []);

    const cleaned = texts.map((t) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 8000));
    try {
      const resp = await this.client.embeddings.create({
        model: this.model,
        input: cleaned,
      });
      if (resp && Array.isArray(resp.data)) {
        return resp.data.map((d) => (Array.isArray(d.embedding) ? d.embedding : []));
      }
    } catch (err) {
      console.warn('[EmbeddingService] Embedding API unavailable, using keyword/FTS fallback:', err.message);
    }
    return texts.map(() => []);
  }

  async embedQuery(text) {
    const [vec] = await this.embedBatch([text]);
    return vec || [];
  }
}

function cosineSimilarity(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length === 0 || a.length !== b.length) return 0;
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i];
    const y = b[i];
    dot += x * y;
    magA += x * x;
    magB += y * y;
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

const embeddingService = new EmbeddingService();
module.exports = { EmbeddingService, embeddingService, cosineSimilarity };
