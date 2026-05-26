import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import { seedWorkItems } from '../data/seed.js';
import { isValidTransition, getAvailableTransitions } from '../services/stateMachine.js';
import { generateAnalysis } from '../services/aiService.js';
import { WorkItem, Clarification } from '../types.js';

const router = Router();

const workItems: WorkItem[] = structuredClone(seedWorkItems);

// GET /api/work-items
router.get('/work-items', (_req, res) => {
  const items = workItems.map(({ clarifications, ...rest }) => ({
    ...rest,
    clarificationCount: clarifications.filter(c => c.status === 'open').length,
  }));
  res.json(items);
});

// GET /api/work-items/:id
router.get('/work-items/:id', (req, res) => {
  const item = workItems.find(w => w.id === req.params.id);
  if (!item) return res.status(404).json({ error: '工作项不存在' });
  res.json(item);
});

// GET /api/work-items/:id/transitions
router.get('/work-items/:id/transitions', (req, res) => {
  const item = workItems.find(w => w.id === req.params.id);
  if (!item) return res.status(404).json({ error: '工作项不存在' });
  res.json(getAvailableTransitions(item.status));
});

// PATCH /api/work-items/:id/transition
router.patch('/work-items/:id/transition', (req, res) => {
  const item = workItems.find(w => w.id === req.params.id);
  if (!item) return res.status(404).json({ error: '工作项不存在' });

  const { targetStatus } = req.body;
  if (!targetStatus) return res.status(400).json({ error: '缺少目标状态' });

  if (!isValidTransition(item.status, targetStatus)) {
    return res.status(400).json({
      error: `不允许从 ${item.status} 流转到 ${targetStatus}`,
      currentStatus: item.status,
      targetStatus,
      allowedTransitions: getAvailableTransitions(item.status),
    });
  }

  const needsBlockingCheck = ['READY', 'IN_DEV', 'TESTING'].includes(targetStatus);
  if (needsBlockingCheck) {
    const blocking = item.clarifications.filter(
      c => c.status === 'open' && (c.severity === 'P0' || c.severity === 'P1')
    );
    if (blocking.length > 0) {
      return res.status(400).json({
        error: `存在 ${blocking.length} 个未解决的高优先级澄清问题，无法流转到 ${targetStatus}`,
        blockingClarifications: blocking.map(c => c.id),
      });
    }
  }

  const from = item.status;
  item.status = targetStatus;
  item.statusHistory.push({ from, to: targetStatus, timestamp: new Date().toISOString() });
  res.json(item);
});

// GET /api/work-items/:id/clarifications
router.get('/work-items/:id/clarifications', (req, res) => {
  const item = workItems.find(w => w.id === req.params.id);
  if (!item) return res.status(404).json({ error: '工作项不存在' });
  res.json(item.clarifications);
});

// POST /api/work-items/:id/clarifications
router.post('/work-items/:id/clarifications', (req, res) => {
  const item = workItems.find(w => w.id === req.params.id);
  if (!item) return res.status(404).json({ error: '工作项不存在' });

  const { content, severity } = req.body;
  if (!content) return res.status(400).json({ error: '问题内容不能为空' });

  const clarification: Clarification = {
    id: `CL-${uuid().slice(0, 8)}`,
    workItemId: item.id,
    content,
    severity: severity || 'P2',
    status: 'open',
    createdAt: new Date().toISOString(),
  };
  item.clarifications.push(clarification);
  res.status(201).json(clarification);
});

// PATCH /api/clarifications/:id
router.patch('/clarifications/:id', (req, res) => {
  let found: Clarification | undefined;
  for (const item of workItems) {
    found = item.clarifications.find(c => c.id === req.params.id);
    if (found) break;
  }
  if (!found) return res.status(404).json({ error: '澄清问题不存在' });

  const { status, answer } = req.body;
  if (status) found.status = status;
  if (answer !== undefined) found.answer = answer;
  res.json(found);
});

// POST /api/work-items/:id/ai-analyze
router.post('/work-items/:id/ai-analyze', (req, res) => {
  const item = workItems.find(w => w.id === req.params.id);
  if (!item) return res.status(404).json({ error: '工作项不存在' });
  // Simulate AI latency
  setTimeout(() => res.json(generateAnalysis(item)), 800);
});

export default router;
