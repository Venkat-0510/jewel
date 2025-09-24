import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { listRates, setRate, setRateSchema } from '../controllers/rates.controller.js';
import { validate } from './util.js';

const router = Router();

router.get('/', requireAuth, listRates);
router.post('/', requireAuth, validate(setRateSchema), setRate);

export default router;

