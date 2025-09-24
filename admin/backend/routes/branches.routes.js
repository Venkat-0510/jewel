import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import Branch from '../models/Branch.js';
import Joi from 'joi';
import { validate } from './util.js';

const upsertSchema = Joi.object({
  name: Joi.string().required(),
  address: Joi.string().required(),
  phone: Joi.string().required(),
  location: Joi.object({ lat: Joi.number().required(), lng: Joi.number().required() }).required()
});

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const items = await Branch.find().sort({ name: 1 });
    res.json({
      items,
      total: items.length,
      page: 1,
      pages: 1,
      limit: items.length
    });
  } catch (error) {
    console.error('Error fetching branches:', error);
    res.status(500).json({ message: 'Error fetching branches' });
  }
});

router.post('/', requireAuth, validate(upsertSchema), async (req, res) => {
  const created = await Branch.create(req.body);
  res.status(201).json(created);
});

router.put('/:id', requireAuth, validate(upsertSchema), async (req, res) => {
  const updated = await Branch.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!updated) return res.status(404).json({ message: 'Not found' });
  res.json(updated);
});

router.delete('/:id', requireAuth, async (req, res) => {
  const deleted = await Branch.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Not found' });
  res.json({ success: true });
});

export default router;

