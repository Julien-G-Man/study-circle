import { z } from 'zod';

const email = z.string().trim().toLowerCase().max(254).pipe(z.email('Must be a valid email'));

export const emptySchema = z.strictObject({});

export const loginSchema = z.strictObject({
  email,
  password: z.string().min(1).max(128),
});

export const createRegisterSchema = (allowedEmailDomain) =>
  z.strictObject({
    fullName: z.string().trim().min(2).max(100),
    email: email.refine((value) => value.endsWith(`@${allowedEmailDomain}`), {
      message: `Must be a @${allowedEmailDomain} address`,
    }),
    programme: z
      .string()
      .trim()
      .max(100)
      .optional()
      .transform((value) => value || null),
    password: z.string().min(10).max(128),
  });
