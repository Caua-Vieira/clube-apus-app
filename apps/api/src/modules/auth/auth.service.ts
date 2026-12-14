import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { SessaoResposta } from '@apus/shared';

import { env } from '../../config/env';
import { AppDataSource } from '../../database/data-source';
import { UsuarioDirecao } from '../../entities/UsuarioDirecao';
import { HttpError } from '../../middlewares/erros';
import type { TokenPayload } from '../../middlewares/autenticar';
import { validarCodigo } from '../clube/clube.service';

const VALIDADE_DIRECAO = '7d';
// Pais não devem precisar digitar o código toda hora; trocar o código já derruba as sessões.
const VALIDADE_MEMBRO = '180d';

function assinar(payload: TokenPayload, expiresIn: string): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn } as jwt.SignOptions);
}

export async function loginDirecao(email: string, senha: string): Promise<SessaoResposta> {
  const usuario = await AppDataSource.getRepository(UsuarioDirecao)
    .createQueryBuilder('u')
    .addSelect('u.senhaHash')
    .where('u.email = :email AND u.ativo = true', { email })
    .getOne();

  // Mesma mensagem para e-mail ou senha errados, para não revelar quais e-mails existem.
  if (!usuario || !(await bcrypt.compare(senha, usuario.senhaHash))) {
    throw new HttpError(401, 'E-mail ou senha incorretos');
  }

  return {
    token: assinar({ perfil: 'direcao', sub: usuario.id }, VALIDADE_DIRECAO),
    perfil: 'direcao',
    usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, cargo: usuario.cargo },
  };
}

export async function entrarComCodigo(codigo: string): Promise<SessaoResposta> {
  const versaoCodigo = await validarCodigo(codigo);
  return {
    token: assinar({ perfil: 'membro', versaoCodigo }, VALIDADE_MEMBRO),
    perfil: 'membro',
  };
}

export async function hashSenha(senha: string): Promise<string> {
  return bcrypt.hash(senha, 12);
}
