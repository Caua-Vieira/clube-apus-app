import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import type { PerfilAcesso } from '@apus/shared';

import { env } from '../config/env';
import { versaoCodigoAtual } from '../modules/clube/clube.service';
import { HttpError } from './erros';

export type TokenPayload =
  | { perfil: 'direcao'; sub: string }
  | { perfil: 'membro'; versaoCodigo: number };

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      sessao?: TokenPayload;
    }
  }
}

function lerToken(header: string | undefined): TokenPayload {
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
 * Exige uma sessão válida de um dos perfis informados.
 * Sessões de membro deixam de valer quando a direção troca o código do clube.
 */
export function autenticar(...perfis: PerfilAcesso[]): RequestHandler {
  return async (req, _res, next) => {
    const sessao = lerToken(req.headers.authorization);

    if (!perfis.includes(sessao.perfil)) {
      throw new HttpError(403, 'Acesso restrito à direção');
    }
    if (sessao.perfil === 'membro' && sessao.versaoCodigo !== (await versaoCodigoAtual())) {
      throw new HttpError(401, 'O código do clube mudou. Entre com o código novo');
    }

    req.sessao = sessao;
    next();
  };
}

/** Atalho para rotas que pais e direção podem ver. */
export const qualquerSessao = autenticar('membro', 'direcao');
/** Atalho para rotas só da direção. */
export const somenteDirecao = autenticar('direcao');
