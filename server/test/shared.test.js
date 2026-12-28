import assert from 'node:assert/strict';
import { test } from 'node:test';
import express from 'express';
import { z } from 'zod';
import { AppError } from '../src/shared/errors.js';
import { createLogger } from '../src/shared/logger.js';
import { errorHandler } from '../src/shared/middleware/errorHandler.js';
import { validate } from '../src/shared/validate.js';
import { serve } from './helpers.js';

test('validate passes parsed values and reports invalid and unknown fields', async (t) => {
  const app = express();
  app.use(express.json());
  app.post('/', validate({ body: z.strictObject({ name: z.string().trim().min(2) }) }), (req, res) =>
    res.json(req.valid),
  );
  app.use(errorHandler(createLogger(() => {})));
  const url = await serve(t, app);
  const post = (body) =>
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

  assert.deepEqual(await (await post({ name: ' Ama ' })).json(), { body: { name: 'Ama' } });

  const res = await post({ name: 'A', admin: true });
  assert.equal(res.status, 400);
  const { error } = await res.json();
  assert.deepEqual(error.details.map((detail) => detail.field).sort(), ['admin', 'name']);
});

test('error codes outside the registry are refused', () => {
  assert.throws(() => new AppError('MADE_UP'), TypeError);
});
