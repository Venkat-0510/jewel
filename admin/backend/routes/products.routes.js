import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { validate } from './util.js';
import { upload } from '../middlewares/upload.middleware.js';
import { listProducts, getProduct, createProduct, updateProduct, deleteProduct, upsertSchema } from '../controllers/products.controller.js';

const router = Router();

router.get('/', requireAuth, listProducts);
router.get('/:id', requireAuth, getProduct);
router.post('/', requireAuth, validate(upsertSchema), createProduct);
router.put('/:id', requireAuth, validate(upsertSchema), updateProduct);
router.delete('/:id', requireAuth, deleteProduct);

router.post('/upload', requireAuth, upload.array('images', 8), (req, res) => {
  const files = (req.files || []).map((f) => ({ url: `/uploads/${f.filename}`, alt: f.originalname }));
  res.json({ files });
});

export default router;

