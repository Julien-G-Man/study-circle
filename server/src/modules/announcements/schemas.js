import { z } from 'zod';
import { idSchema } from '../../shared/schemas.js';

export const groupParamsSchema = z.strictObject({ id: idSchema });

export const createAnnouncementSchema = z.strictObject({
  body: z.string().trim().min(1).max(2000),
});
