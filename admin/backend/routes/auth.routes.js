import { Router } from 'express';
import { validate } from './util.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { login, seedAdmin, verifyToken, loginSchema } from '../controllers/auth.controller.js';

const router = Router();

router.post('/login', validate(loginSchema), login);
router.post('/seed', seedAdmin);
router.get('/verify', requireAuth, verifyToken);

export default router;

