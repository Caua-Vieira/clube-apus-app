import type { Request, RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import type { AccessRole } from '@apus/shared';

import { env } from '../config/env';
import { currentCodeVersion } from '../modules/club/club.service';
import { HttpError } from './errors';

export type TokenPayload =
  | { role: 'leadership'; sub: string }
  | { role: 'board'; codeVersion: number }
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

// Sessões por código deixam de valer quando a direção troca o código do público delas.
export function authenticate(...roles: AccessRole[]): RequestHandler {
  return async (req, _res, next) => {
    const auth = readToken(req.headers.authorization);

    if (!roles.includes(auth.role)) {
      throw new HttpError(403, 'Acesso restrito à direção');
    }
    if (auth.role !== 'leadership') {
      const kind = auth.role === 'board' ? 'board' : 'guardians';
      if (auth.codeVersion !== (await currentCodeVersion(kind))) {
        throw new HttpError(401, 'O código mudou. Entre com o código novo');
      }
    }

    req.auth = auth;
    next();
  };
}

/** Tipo da sessão que fez a requisição; só vale depois de authenticate(). */
export function sessionRole(req: Request): AccessRole {
  if (!req.auth) throw new HttpError(401, 'Faça login para continuar');
  return req.auth.role;
}

export const anySession = authenticate('member', 'board', 'leadership');
export const leadershipOnly = authenticate('leadership');
