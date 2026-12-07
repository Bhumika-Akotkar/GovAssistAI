const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const { collegeService } = require('../services/CollegeService');

const router = express.Router();

// ============================================================================
// College Config & Public Website Data
// ============================================================================

router.get('/config', async (req, res) => {
  try {
    const config = await collegeService.getConfig();
    res.json(config);
  } catch (err) {
    console.error('[College API] getConfig error:', err);
    res.status(500).json({ error: 'Failed to fetch college config' });
  }
});

router.put('/config', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const updated = await collegeService.updateConfig(req.body || {});
    res.json(updated);
  } catch (err) {
    console.error('[College API] updateConfig error:', err);
    res.status(400).json({ error: 'Failed to update college config' });
  }
});

// ============================================================================
// Programs & Fee Structure
// ============================================================================

router.get('/programs', async (req, res) => {
  try {
    const activeOnly = req.query.includeInactive !== 'true';
    const programs = await collegeService.listPrograms({
      degreeLevel: req.query.degreeLevel,
      department: req.query.department,
      search: req.query.search,
      activeOnly,
    });
    res.json(programs);
  } catch (err) {
    console.error('[College API] listPrograms error:', err);
    res.status(500).json({ error: 'Failed to load programs' });
  }
});

router.get('/programs/:slugOrId', async (req, res) => {
  try {
    const prog = await collegeService.getProgram(req.params.slugOrId);
    if (!prog) return res.status(404).json({ error: 'Program not found' });
    res.json(prog);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load program' });
  }
});

router.post('/programs', authenticate, requireRole('admin'), async (req, res) => {
  try {
    if (!req.body?.name) return res.status(400).json({ error: 'Program name is required' });
    const prog = await collegeService.upsertProgram(req.body);
    res.status(201).json(prog);
  } catch (err) {
    console.error('[College API] createProgram error:', err);
    res.status(400).json({ error: err.message || 'Failed to save program' });
  }
});

router.put('/programs/:id', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const prog = await collegeService.upsertProgram({ ...req.body, id: req.params.id });
    res.json(prog);
  } catch (err) {
    console.error('[College API] updateProgram error:', err);
    res.status(400).json({ error: err.message || 'Failed to update program' });
  }
});

router.delete('/programs/:id', authenticate, requireRole('admin'), async (req, res) => {
  try {
    await collegeService.deleteProgram(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete program' });
  }
});

router.post('/calculate-fees', async (req, res) => {
  try {
    const result = await collegeService.calculateProgramFees(req.body || {});
    res.json(result);
  } catch (err) {
    console.error('[College API] calculateFees error:', err);
    res.status(500).json({ error: 'Failed to calculate fees' });
  }
});

// ============================================================================
// Scholarships
// ============================================================================

router.get('/scholarships', async (req, res) => {
  try {
    const activeOnly = req.query.includeInactive !== 'true';
    const items = await collegeService.listScholarships({
      providerType: req.query.providerType,
      degreeLevel: req.query.degreeLevel,
      category: req.query.category,
      search: req.query.search,
      activeOnly,
    });
    res.json(items);
  } catch (err) {
    console.error('[College API] listScholarships error:', err);
    res.status(500).json({ error: 'Failed to load scholarships' });
  }
});

router.post('/scholarships/evaluate', async (req, res) => {
  try {
    const result = await collegeService.evaluateScholarships(req.body || {});
    res.json(result);
  } catch (err) {
    console.error('[College API] evaluateScholarships error:', err);
    res.status(500).json({ error: 'Failed to evaluate scholarships' });
  }
});

router.post('/scholarships', authenticate, requireRole('admin'), async (req, res) => {
  try {
    if (!req.body?.name) return res.status(400).json({ error: 'Scholarship name is required' });
    const item = await collegeService.upsertScholarship(req.body);
    res.status(201).json(item);
  } catch (err) {
    console.error('[College API] createScholarship error:', err);
    res.status(400).json({ error: err.message || 'Failed to save scholarship' });
  }
});

router.put('/scholarships/:id', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const item = await collegeService.upsertScholarship({ ...req.body, id: req.params.id });
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message || 'Failed to update scholarship' });
  }
});

router.delete('/scholarships/:id', authenticate, requireRole('admin'), async (req, res) => {
  try {
    await collegeService.deleteScholarship(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete scholarship' });
  }
});

// ============================================================================
// Admission Inquiries / Student Leads
// ============================================================================

router.post('/inquiries', async (req, res) => {
  try {
    const inquiry = await collegeService.createInquiry({
      ...req.body,
      channel: req.body?.channel || 'website_form',
    });
    res.status(201).json(inquiry);
  } catch (err) {
    console.error('[College API] createInquiry error:', err);
    res.status(400).json({ error: 'Failed to submit inquiry' });
  }
});

router.get('/inquiries', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const list = await collegeService.listInquiries({ status: req.query.status });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load inquiries' });
  }
});

router.patch('/inquiries/:id', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const updated = await collegeService.updateInquiryStatus(req.params.id, req.body || {});
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: 'Failed to update inquiry' });
  }
});

module.exports = router;
