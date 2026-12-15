import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

/** Validates and normalizes req.body with an @apus/shared schema. Errors become 400s in errorHandler. */
export function validateBody(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    req.body = schema.parse(req.body);
    next();
  };
}
