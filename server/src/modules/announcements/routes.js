import { Router } from 'express';
import { requireCsrfToken } from '../../shared/middleware/csrf.js';
import { emptySchema } from '../../shared/schemas.js';
import { validate } from '../../shared/validate.js';
import {
  announcementParamsSchema,
  createAnnouncementSchema,
  groupParamsSchema,
  listAnnouncementsSchema,
} from './schemas.js';

export function createAnnouncementsRouter({ service, requireAuth }) {
  // The group id is part of the path this router is mounted on.
  const router = Router({ mergeParams: true });
  router.use(requireAuth, requireCsrfToken);

  router.get('/', validate({ params: groupParamsSchema, query: listAnnouncementsSchema }), (req, res) => {
    res.json(service.listAnnouncements(req.valid.params.id, req.valid.query, req.user.id));
  });

  router.post(
    '/',
    validate({ params: groupParamsSchema, query: emptySchema, body: createAnnouncementSchema }),
    (req, res) => {
      const announcement = service.postAnnouncement(req.valid.params.id, req.valid.body, req.user.id);
      res.status(201).json({ announcement });
    },
  );

  router.delete(
    '/:announcementId',
    validate({ params: announcementParamsSchema, query: emptySchema }),
    (req, res) => {
      const { id, announcementId } = req.valid.params;
      service.deleteAnnouncement(id, announcementId, req.user.id);
      res.status(204).end();
    },
  );

  return router;
}
