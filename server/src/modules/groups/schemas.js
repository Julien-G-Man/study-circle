import { z } from 'zod';
import { idSchema } from '../../shared/schemas.js';

export const groupParamsSchema = z.strictObject({ id: idSchema });

export const createGroupSchema = z.strictObject({
  course: z.string().trim().min(2).max(100),
  topic: z.string().trim().min(2).max(200),
  // Stored times are compared as text, so every value needs the same precision.
  meetsAt: z.iso.datetime().transform((value) => new Date(value).toISOString()),
  location: z.string().trim().min(2).max(200),
  maxMembers: z.number().int().min(2).max(100),
});
