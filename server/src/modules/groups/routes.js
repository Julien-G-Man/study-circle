import { Router } from 'express';
import { requireCsrfToken } from '../../shared/middleware/csrf.js';
import { emptySchema } from '../../shared/schemas.js';
import { validate } from '../../shared/validate.js';
import {
  createGroupSchema,
  groupParamsSchema,
  myGroupsSchema,
  searchGroupsSchema,
  updateGroupSchema,
} from './schemas.js';

export function createGroupsRouter({ service, requireAuth }) {
  const router = Router();
  router.use(requireAuth, requireCsrfToken);

  router.get('/', validate({ query: searchGroupsSchema }), (req, res) => {
    res.json(service.searchGroups(req.valid.query, req.user.id));
  });

  router.post('/', validate({ query: emptySchema, body: createGroupSchema }), (req, res) => {
    res.status(201).json({ group: service.createGroup(req.valid.body, req.user.id) });
  });

  router.get('/:id', validate({ params: groupParamsSchema, query: emptySchema }), (req, res) => {
    res.json({ group: service.getGroup(req.valid.params.id, req.user.id) });
  });

  router.patch(
    '/:id',
    validate({ params: groupParamsSchema, query: emptySchema, body: updateGroupSchema }),
    (req, res) => {
      res.json({ group: service.updateGroup(req.valid.params.id, req.valid.body, req.user.id) });
    },
  );

  router.delete('/:id', validate({ params: groupParamsSchema, query: emptySchema }), (req, res) => {
    service.deleteGroup(req.valid.params.id, req.user.id);
    res.status(204).end();
  });

  router.post(
    '/:id/members',
    validate({ params: groupParamsSchema, query: emptySchema, body: emptySchema.optional() }),
    (req, res) => {
      res.status(201).json({ group: service.joinGroup(req.valid.params.id, req.user.id) });
    },
  );

  router.delete('/:id/members/me', validate({ params: groupParamsSchema, query: emptySchema }), (req, res) => {
    service.leaveGroup(req.valid.params.id, req.user.id);
    res.status(204).end();
  });

  router.get('/:id/members', validate({ params: groupParamsSchema, query: emptySchema }), (req, res) => {
    res.json({ items: service.listMembers(req.valid.params.id, req.user.id) });
  });

  return router;
}

export function createMyGroupsRouter({ service, requireAuth }) {
  const router = Router();
  router.get('/', requireAuth, validate({ query: myGroupsSchema }), (req, res) => {
    res.json(service.listMyGroups(req.valid.query, req.user.id));
  });
  return router;
}
