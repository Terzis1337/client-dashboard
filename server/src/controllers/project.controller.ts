import type { Request, Response } from 'express';
import * as projectService from '../services/project.service';

export async function create(req: Request<{ clientId: string }>, res: Response) {
  const project = await projectService.createProject(req.user!, req.params.clientId, req.body);
  res.status(201).json(project);
}

export async function update(req: Request<{ id: string }>, res: Response) {
  res.json(await projectService.updateProject(req.user!, req.params.id, req.body));
}

export async function remove(req: Request<{ id: string }>, res: Response) {
  await projectService.deleteProject(req.user!, req.params.id);
  res.status(204).end();
}
