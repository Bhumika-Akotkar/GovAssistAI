const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const { dbService } = require('../services/DatabaseService');
const { slugify } = require('../services/CollegeService');

const router = express.Router();

// GET /api/flows - List conversation flows (public can filter ?activeOnly=true)
router.get('/', async (req, res) => {
  try {
    const activeOnly = req.query.activeOnly === 'true';
    const flows = await dbService.prisma.conversationFlow.findMany({
      where: activeOnly ? { isActive: true } : {},
      orderBy: [{ priority: 'asc' }, { createdAt: 'asc' }],
    });
    res.json(flows);
  } catch (err) {
    console.error('[Flows API] list error:', err);
    res.status(500).json({ error: 'Failed to load flows' });
  }
});

// POST /api/flows - Create a customizable flow (admin only)
router.post('/', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const {
      name,
      slug,
      category,
      description,
      triggerKeywords,
      triggerIntent,
      isActive,
      priority,
      steps,
      completionAction,
    } = req.body || {};

    if (!name || !Array.isArray(steps) || steps.length === 0) {
      return res.status(400).json({ error: 'Flow name and at least one step are required' });
    }

    const finalSlug = slug ? slugify(slug) : slugify(name);
    const created = await dbService.prisma.conversationFlow.create({
      data: {
        slug: finalSlug,
        name,
        category: category || 'custom',
        description: description || '',
        triggerKeywords: Array.isArray(triggerKeywords) ? triggerKeywords : [],
        triggerIntent: triggerIntent || finalSlug,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
        priority: Number(priority) || 10,
        steps,
        completionAction: completionAction || { type: 'save_inquiry' },
      },
    });
    res.status(201).json(created);
  } catch (err) {
    console.error('[Flows API] create error:', err);
    res.status(400).json({ error: err.message || 'Failed to create flow' });
  }
});

// PUT /api/flows/:id - Update a flow
router.put('/:id', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const data = { ...req.body };
    delete data.id;
    delete data.createdAt;
    delete data.updatedAt;
    if (data.slug) data.slug = slugify(data.slug);
    if (data.priority !== undefined) data.priority = Number(data.priority);

    const updated = await dbService.prisma.conversationFlow.update({
      where: { id: req.params.id },
      data,
    });
    res.json(updated);
  } catch (err) {
    console.error('[Flows API] update error:', err);
    res.status(400).json({ error: err.message || 'Failed to update flow' });
  }
});

// POST /api/flows/:id/duplicate - Clone an existing flow
router.post('/:id/duplicate', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const source = await dbService.prisma.conversationFlow.findUnique({ where: { id: req.params.id } });
    if (!source) return res.status(404).json({ error: 'Flow not found' });

    const copySlug = `${source.slug}-copy-${Date.now().toString().slice(-4)}`;
    const cloned = await dbService.prisma.conversationFlow.create({
      data: {
        slug: copySlug,
        name: `${source.name} (Copy)`,
        category: source.category,
        description: source.description,
        triggerKeywords: source.triggerKeywords,
        triggerIntent: copySlug,
        isActive: false,
        priority: (source.priority || 10) + 1,
        steps: source.steps,
        completionAction: source.completionAction,
      },
    });
    res.status(201).json(cloned);
  } catch (err) {
    console.error('[Flows API] duplicate error:', err);
    res.status(500).json({ error: 'Failed to duplicate flow' });
  }
});

// DELETE /api/flows/:id
router.delete('/:id', authenticate, requireRole('admin'), async (req, res) => {
  try {
    await dbService.prisma.conversationFlow.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    console.error('[Flows API] delete error:', err);
    res.status(500).json({ error: 'Failed to delete flow' });
  }
});

module.exports = router;
