import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3001),
    DATABASE_PATH: z.string().trim().min(1).optional(),
    APP_ORIGIN: z.url({ protocol: /^https?$/ }).optional(),
    ALLOWED_EMAIL_DOMAIN: z.string().trim().toLowerCase().regex(z.regexes.domain).default('st.knust.edu.gh'),
    REGISTRATIONS_PER_HOUR: z.coerce.number().int().min(1).default(30),
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(0),
    DEMO_PASSWORD: z.string().min(10).max(128).optional(),
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.DATABASE_PATH, {
    path: ['DATABASE_PATH'],
    message: 'Required in production',
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.APP_ORIGIN, {
    path: ['APP_ORIGIN'],
    message: 'Required in production',
  });

export function loadConfig(env = process.env) {
  const result = envSchema.safeParse(env);
  if (!result.success) {
    const problems = result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
    throw new Error(`Invalid configuration. ${problems.join('; ')}`);
  }

  const settings = result.data;
  return {
    isProduction: settings.NODE_ENV === 'production',
    port: settings.PORT,
    databasePath: path.resolve(serverRoot, settings.DATABASE_PATH ?? 'studycircle.db'),
    appOrigin: new URL(settings.APP_ORIGIN ?? 'http://localhost:5173').origin,
    allowedEmailDomain: settings.ALLOWED_EMAIL_DOMAIN,
    registrationsPerHour: settings.REGISTRATIONS_PER_HOUR,
    trustProxyHops: settings.TRUST_PROXY_HOPS,
    demoPassword: settings.DEMO_PASSWORD,
  };
}
