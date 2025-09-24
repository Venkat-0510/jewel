import { Router } from 'express';
import { validate } from '../middlewares/validate.middleware.js';
import { listProducts, getProduct, listSchema } from '../controllers/products.controller.js';

const router = Router();

router.get('/', validate(listSchema, 'query'), listProducts);
router.get('/:id', getProduct);

export default router;

