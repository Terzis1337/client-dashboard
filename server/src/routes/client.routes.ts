import { Router } from 'express';
import * as clients from '../controllers/client.controller';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { clientInputSchema } from '../schemas/client.schema';

const router = Router();

router.use(requireAuth);

router.get('/', clients.list);
router.get('/:id', clients.getOne);
router.post('/', validateBody(clientInputSchema), clients.create);
router.put('/:id', validateBody(clientInputSchema), clients.update);
router.delete('/:id', clients.remove);

export default router;
