import type { Request, Response } from 'express';
import { getDashboardStats } from '../services/stats.service';

export async function dashboard(req: Request, res: Response) {
  res.json(await getDashboardStats(req.user!));
}
