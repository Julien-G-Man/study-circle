import { AppError } from './errors.js';

/**
 * Validates request parts against strict zod schemas, for example
 * `validate({ params, body })`. Parsed values are placed on `req.valid`
 * because `req.query` is read-only in Express 5.
 */
export function validate(schemas) {
  return (req, _res, next) => {
    const valid = {};
    const details = [];

    for (const [part, schema] of Object.entries(schemas)) {
      const result = schema.safeParse(req[part]);
      if (result.success) valid[part] = result.data;
      else details.push(...result.error.issues.flatMap((issue) => toDetails(issue, part)));
    }

    if (details.length > 0) throw new AppError('VALIDATION_ERROR', { details });
    req.valid = valid;
    next();
  };
}

function toDetails(issue, part) {
  if (issue.code === 'unrecognized_keys') {
    return issue.keys.map((key) => ({ field: [...issue.path, key].join('.'), message: 'Unknown field' }));
  }
  return [{ field: issue.path.join('.') || part, message: issue.message }];
}
