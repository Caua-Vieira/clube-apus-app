import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

/** Valida e normaliza req.body com um schema do @apus/shared. Erros viram 400 no tratarErros. */
export function validarBody(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    req.body = schema.parse(req.body);
    next();
  };
}
