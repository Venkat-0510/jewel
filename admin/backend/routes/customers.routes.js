import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { listCustomers, getCustomerHistory } from '../controllers/customers.controller.js';

const router = Router();

router.get('/', requireAuth, listCustomers);
router.get('/:phone', requireAuth, getCustomerHistory);

export default router;

