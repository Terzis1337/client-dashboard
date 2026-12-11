import { Router } from 'express';
import * as projects from '../controllers/project.controller';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { projectInputSchema } from '../schemas/project.schema';

// Creating a project lives under its client: POST /api/clients/:clientId/projects
// (see client.routes.ts). Update and delete use the project's own id.
const router = Router();

router.use(requireAuth);

router.put('/:id', validateBody(projectInputSchema), projects.update);
router.delete('/:id', projects.remove);

export default router;
