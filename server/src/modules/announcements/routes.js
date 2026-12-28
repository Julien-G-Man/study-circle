import { Router } from 'express';
import { requireCsrfToken } from '../../shared/middleware/csrf.js';
import { emptySchema } from '../../shared/schemas.js';
import { validate } from '../../shared/validate.js';
import { createAnnouncementSchema, groupParamsSchema } from './schemas.js';

export function createAnnouncementsRouter({ service, requireAuth }) {
  // The group id is part of the path this router is mounted on.
  const router = Router({ mergeParams: true });
  router.use(requireAuth, requireCsrfToken);

  router.post(
    '/',
    validate({ params: groupParamsSchema, query: emptySchema, body: createAnnouncementSchema }),
    (req, res) => {
      const announcement = service.postAnnouncement(req.valid.params.id, req.valid.body, req.user.id);
      res.status(201).json({ announcement });
    },
  );

  return router;
}
