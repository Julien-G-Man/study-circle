import { z } from 'zod';

export const emptySchema = z.strictObject({});

const integerText = (min, max) =>
  z
    .string()
    .regex(/^\d{1,15}$/, 'Must be a whole number')
    .transform(Number)
    .pipe(z.number().min(min).max(max));

export const idSchema = integerText(1, Number.MAX_SAFE_INTEGER);

export const booleanText = z.enum(['true', 'false']).transform((value) => value === 'true');

export const paginationFields = {
  limit: integerText(1, 50).default(20),
  offset: integerText(0, Number.MAX_SAFE_INTEGER).default(0),
};
