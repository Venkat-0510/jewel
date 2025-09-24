import { Router } from 'express';
import { getLatestRates } from '../controllers/rates.controller.js';

const router = Router();

router.get('/latest', getLatestRates);

export default router;

