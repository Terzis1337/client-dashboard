import type { Request, Response } from 'express';
import * as clientService from '../services/client.service';
import { clientListQuerySchema } from '../schemas/client.schema';

export async function list(req: Request, res: Response) {
  const query = clientListQuerySchema.parse(req.query);
  res.json(await clientService.listClients(req.user!, query));
}

export async function getOne(req: Request<{ id: string }>, res: Response) {
  res.json(await clientService.getClient(req.user!, req.params.id));
}

export async function create(req: Request, res: Response) {
  const client = await clientService.createClient(req.user!, req.body);
  res.status(201).json(client);
}

export async function update(req: Request<{ id: string }>, res: Response) {
  res.json(await clientService.updateClient(req.user!, req.params.id, req.body));
}

export async function remove(req: Request<{ id: string }>, res: Response) {
  await clientService.deleteClient(req.user!, req.params.id);
  res.status(204).end();
}
