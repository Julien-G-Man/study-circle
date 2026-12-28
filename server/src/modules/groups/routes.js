import { Router } from 'express';
import { requireCsrfToken } from '../../shared/middleware/csrf.js';
import { emptySchema } from '../../shared/schemas.js';
import { validate } from '../../shared/validate.js';
import { createGroupSchema, groupParamsSchema } from './schemas.js';

export function createGroupsRouter({ service, requireAuth }) {
  const router = Router();
  router.use(requireAuth, requireCsrfToken);

  router.post('/', validate({ query: emptySchema, body: createGroupSchema }), (req, res) => {
    res.status(201).json({ group: service.createGroup(req.valid.body, req.user.id) });
  });

  router.get('/:id', validate({ params: groupParamsSchema, query: emptySchema }), (req, res) => {
    res.json({ group: service.getGroup(req.valid.params.id, req.user.id) });
  });

  return router;
}
