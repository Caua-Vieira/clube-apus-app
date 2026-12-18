import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { SessionResponse } from '@apus/shared';

import { env } from '../../config/env';
import { AppDataSource } from '../../database/data-source';
import { LeadershipUser } from '../../entities/LeadershipUser';
import { HttpError } from '../../middlewares/errors';
import type { TokenPayload } from '../../middlewares/authenticate';
import { matchAccessCode } from '../club/club.service';

const LEADERSHIP_TTL = '7d';
// Pais e diretoria não devem precisar digitar o código toda hora; trocar o código já derruba as sessões.
const MEMBER_TTL = '180d';

function sign(payload: TokenPayload, expiresIn: string): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn } as jwt.SignOptions);
}

export async function loginLeadership(email: string, password: string): Promise<SessionResponse> {
  const user = await AppDataSource.getRepository(LeadershipUser)
    .createQueryBuilder('u')
    .addSelect('u.passwordHash')
    .where('u.email = :email AND u.active = true', { email })
    .getOne();

  // Mesma mensagem para e-mail ou senha errados, para não revelar quais e-mails existem.
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'E-mail ou senha incorretos');
  }

  return {
    token: sign({ role: 'leadership', sub: user.id }, LEADERSHIP_TTL),
    role: 'leadership',
    user: { id: user.id, name: user.name, email: user.email, position: user.position },
  };
}

export async function loginWithCode(code: string): Promise<SessionResponse> {
  const { kind, version } = await matchAccessCode(code);
  const role = kind === 'board' ? 'board' : 'member';
  return { token: sign({ role, codeVersion: version }, MEMBER_TTL), role };
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}
