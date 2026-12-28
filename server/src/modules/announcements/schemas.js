import { z } from 'zod';
import { idSchema, paginationFields } from '../../shared/schemas.js';

export const groupParamsSchema = z.strictObject({ id: idSchema });

export const announcementParamsSchema = z.strictObject({ id: idSchema, announcementId: idSchema });

export const listAnnouncementsSchema = z.strictObject(paginationFields);

export const createAnnouncementSchema = z.strictObject({
  body: z.string().trim().min(1).max(2000),
});
