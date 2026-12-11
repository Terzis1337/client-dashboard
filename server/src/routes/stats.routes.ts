import { Router } from 'express';
import * as stats from '../controllers/stats.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/dashboard', requireAuth, stats.dashboard);

export default router;
