import assert from 'node:assert/strict';
import { test } from 'node:test';
import express from 'express';
import { z } from 'zod';
import { AppError } from '../src/shared/errors.js';
import { createLogger } from '../src/shared/logger.js';
import { errorHandler } from '../src/shared/middleware/errorHandler.js';
import { booleanText, idSchema, paginationFields } from '../src/shared/schemas.js';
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

test('query and path values are parsed strictly', () => {
  const pagination = z.strictObject(paginationFields);
  assert.deepEqual(pagination.parse({}), { limit: 20, offset: 0 });
  assert.deepEqual(pagination.parse({ limit: '50', offset: '3' }), { limit: 50, offset: 3 });
  for (const limit of ['0', '51', '1.5', '1e1', '', '-1']) {
    assert.equal(pagination.safeParse({ limit }).success, false);
  }

  assert.equal(idSchema.parse('7'), 7);
  for (const id of ['0', 'abc', '0x1']) assert.equal(idSchema.safeParse(id).success, false);
  assert.equal(booleanText.parse('false'), false);
  assert.equal(booleanText.safeParse('yes').success, false);
});
