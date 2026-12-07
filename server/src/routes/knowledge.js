const express = require('express');
const multer = require('multer');
const { authenticate, requireRole } = require('../middleware/auth');
const { knowledgeService } = require('../services/rag/KnowledgeService');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15 MB max per document
});

// GET /api/knowledge/documents - List indexed RAG documents
router.get('/documents', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const docs = await knowledgeService.listDocuments({ category: req.query.category });
    res.json(docs);
  } catch (err) {
    console.error('[Knowledge API] listDocuments error:', err);
    res.status(500).json({ error: 'Failed to list knowledge documents' });
  }
});

// GET /api/knowledge/documents/:id - Inspect document & chunks
router.get('/documents/:id', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const doc = await knowledgeService.getDocument(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    res.json(doc);
  } catch (err) {
    console.error('[Knowledge API] getDocument error:', err);
    res.status(500).json({ error: 'Failed to fetch document' });
  }
});

// POST /api/knowledge/upload - Upload PDF, DOCX, TXT, MD, CSV, JSON
router.post('/upload', authenticate, requireRole('admin'), upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const { title, category } = req.body;
    const ext = req.file.originalname.split('.').pop()?.toLowerCase() || 'txt';
    const doc = await knowledgeService.ingestDocument({
      title: title || req.file.originalname,
      category: category || 'general',
      sourceType: ext,
      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
      buffer: req.file.buffer,
    });
    res.status(201).json(doc);
  } catch (err) {
    console.error('[Knowledge API] upload error:', err);
    res.status(400).json({ error: err.message || 'Failed to index uploaded document' });
  }
});

// POST /api/knowledge/url - Scrape & index a webpage URL
router.post('/url', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const { url, title, category } = req.body;
    if (!url || !/^https?:\/\//i.test(url)) {
      return res.status(400).json({ error: 'A valid http/https URL is required' });
    }
    const doc = await knowledgeService.ingestDocument({
      title,
      category: category || 'general',
      sourceType: 'url',
      sourceUrl: url,
    });
    res.status(201).json(doc);
  } catch (err) {
    console.error('[Knowledge API] url ingest error:', err);
    res.status(400).json({ error: err.message || 'Failed to index URL' });
  }
});

// POST /api/knowledge/text - Ingest raw text / notice / policy
router.post('/text', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const { title, category, text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Text content is required' });
    }
    const doc = await knowledgeService.ingestDocument({
      title: title || 'Manual Knowledge Entry',
      category: category || 'general',
      sourceType: 'manual',
      text,
    });
    res.status(201).json(doc);
  } catch (err) {
    console.error('[Knowledge API] text ingest error:', err);
    res.status(400).json({ error: err.message || 'Failed to index text' });
  }
});

// POST /api/knowledge/search - Test RAG retrieval (admin or authenticated tester)
router.post('/search', async (req, res) => {
  try {
    const { query, category, topK } = req.body || {};
    if (!query || !String(query).trim()) {
      return res.status(400).json({ error: 'Query is required' });
    }
    const results = await knowledgeService.searchKnowledge(query, {
      category: category || null,
      topK: Math.min(Number(topK) || 5, 15),
    });
    res.json({ query, results });
  } catch (err) {
    console.error('[Knowledge API] search error:', err);
    res.status(500).json({ error: 'Failed to search knowledge base' });
  }
});

// DELETE /api/knowledge/documents/:id
router.delete('/documents/:id', authenticate, requireRole('admin'), async (req, res) => {
  try {
    await knowledgeService.deleteDocument(req.params.id);
    res.json({ success: true });
  } catch (err) {
    console.error('[Knowledge API] delete error:', err);
    res.status(500).json({ error: 'Failed to delete document' });
  }
});

module.exports = router;
