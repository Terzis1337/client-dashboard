import { Router } from 'express';
import * as clients from '../controllers/client.controller';
import * as projects from '../controllers/project.controller';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { clientInputSchema } from '../schemas/client.schema';
import { projectInputSchema } from '../schemas/project.schema';

const router = Router();

router.use(requireAuth);

router.get('/', clients.list);
router.get('/:id', clients.getOne);
router.post('/', validateBody(clientInputSchema), clients.create);
router.put('/:id', validateBody(clientInputSchema), clients.update);
router.delete('/:id', clients.remove);

router.post('/:clientId/projects', validateBody(projectInputSchema), projects.create);

export default router;
