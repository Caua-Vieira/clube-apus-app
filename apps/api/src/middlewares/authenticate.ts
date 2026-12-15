import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import type { AccessRole } from '@apus/shared';

import { env } from '../config/env';
import { currentCodeVersion } from '../modules/club/club.service';
import { HttpError } from './errors';

export type TokenPayload =
  | { role: 'leadership'; sub: string }
  | { role: 'member'; codeVersion: number };

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth?: TokenPayload;
    }
  }
}

function readToken(header: string | undefined): TokenPayload {
  if (!header?.startsWith('Bearer ')) {
    throw new HttpError(401, 'Faça login para continuar');
  }
  try {
    return jwt.verify(header.slice(7), env.JWT_SECRET) as TokenPayload;
  } catch {
    throw new HttpError(401, 'Sessão expirada. Entre novamente');
  }
}

/**
 * Requires a valid session for one of the given roles.
 * Member sessions stop working once leadership changes the club access code.
 */
export function authenticate(...roles: AccessRole[]): RequestHandler {
  return async (req, _res, next) => {
    const auth = readToken(req.headers.authorization);

    if (!roles.includes(auth.role)) {
      throw new HttpError(403, 'Acesso restrito à direção');
    }
    if (auth.role === 'member' && auth.codeVersion !== (await currentCodeVersion())) {
      throw new HttpError(401, 'O código do clube mudou. Entre com o código novo');
    }

    req.auth = auth;
    next();
  };
}

/** Routes that both parents and leadership can access. */
export const anySession = authenticate('member', 'leadership');
/** Leadership-only routes. */
export const leadershipOnly = authenticate('leadership');
