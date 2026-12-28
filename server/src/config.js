import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3001),
    DATABASE_PATH: z.string().trim().min(1).optional(),
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.DATABASE_PATH, {
    path: ['DATABASE_PATH'],
    message: 'Required in production',
  });

export function loadConfig(env = process.env) {
  const result = envSchema.safeParse(env);
  if (!result.success) {
    const problems = result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
    throw new Error(`Invalid configuration. ${problems.join('; ')}`);
  }

  const { NODE_ENV, PORT, DATABASE_PATH } = result.data;
  return {
    isProduction: NODE_ENV === 'production',
    port: PORT,
    databasePath: path.resolve(serverRoot, DATABASE_PATH ?? 'studycircle.db'),
  };
}
