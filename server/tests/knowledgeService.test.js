const test = require('node:test');
const assert = require('node:assert/strict');
const { chunkText, extractTextFromBuffer } = require('../src/services/rag/DocumentParser');
const { cosineSimilarity } = require('../src/services/rag/EmbeddingService');
const { tokenize, keywordScore } = require('../src/services/rag/KnowledgeService');

test('DocumentParser: extractTextFromBuffer converts CSV and JSON into readable RAG text', async () => {
  const csvBuf = Buffer.from('Program,Tuition,Hostel\nB.Tech CSE,145000,85000\nMBA,175000,90000', 'utf8');
  const csvText = await extractTextFromBuffer(csvBuf, { fileName: 'fees.csv' });
  assert.match(csvText, /Program: B\.Tech CSE \| Tuition: 145000 \| Hostel: 85000/);

  const jsonBuf = Buffer.from(JSON.stringify({ college: 'HITM', deadline: 'May 31, 2026' }), 'utf8');
  const jsonText = await extractTextFromBuffer(jsonBuf, { fileName: 'dates.json' });
  assert.match(jsonText, /college: HITM/);
  assert.match(jsonText, /deadline: May 31, 2026/);
});

test('DocumentParser: chunkText splits long text with overlap and sequential indices', () => {
  const longPara = Array.from({ length: 40 }, (_, i) => `Sentence ${i} covers admission fee and scholarship deadlines.`).join(' ');
  const chunks = chunkText(longPara, { chunkSize: 300, overlap: 50 });
  assert.ok(chunks.length >= 4);
  assert.equal(chunks[0].chunkIndex, 0);
  assert.equal(chunks[1].chunkIndex, 1);
  assert.ok(chunks.every((c) => c.content.length > 0));
});

test('EmbeddingService & KnowledgeService scoring: cosineSimilarity and keywordScore rank relevant content higher', () => {
  const simSame = cosineSimilarity([1, 0, 1], [1, 0, 1]);
  const simOrth = cosineSimilarity([1, 0, 0], [0, 1, 0]);
  assert.ok(simSame > 0.99);
  assert.equal(simOrth, 0);

  const tokens = tokenize('What is the hostel mess fee refund policy?');
  const relevantScore = keywordScore(tokens, 'Hostel mess fee is 42000 and UGC refund policy gives 100% refund.', 'Hostel & Refund');
  const irrelevantScore = keywordScore(tokens, 'Our placement cell partnered with Microsoft and Amazon.', 'Placements');
  assert.ok(relevantScore > irrelevantScore);
});
