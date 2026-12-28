import { z } from 'zod';
import { booleanText, idSchema, paginationFields } from '../../shared/schemas.js';

export const groupParamsSchema = z.strictObject({ id: idSchema });

const searchText = z.string().trim().min(1).max(200).optional();

export const searchGroupsSchema = z.strictObject({
  q: searchText,
  course: searchText,
  location: searchText,
  date: z.iso.date().optional(),
  availableOnly: booleanText.default(false),
  includePast: booleanText.default(false),
  ...paginationFields,
});

export const myGroupsSchema = z.strictObject({
  upcoming: booleanText.default(true),
  ...paginationFields,
});

export const createGroupSchema = z.strictObject({
  course: z.string().trim().min(2).max(100),
  topic: z.string().trim().min(2).max(200),
  // Stored times are compared as text, so every value needs the same precision.
  meetsAt: z.iso.datetime().transform((value) => new Date(value).toISOString()),
  location: z.string().trim().min(2).max(200),
  maxMembers: z.number().int().min(2).max(100),
});

export const updateGroupSchema = createGroupSchema
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, { message: 'Send at least one field' });
