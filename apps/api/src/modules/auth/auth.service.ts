import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { SessionResponse } from '@apus/shared';

import { env } from '../../config/env';
import { AppDataSource } from '../../database/data-source';
import { LeadershipUser } from '../../entities/LeadershipUser';
import { HttpError } from '../../middlewares/errors';
import type { TokenPayload } from '../../middlewares/authenticate';
import { validateAccessCode } from '../club/club.service';

const LEADERSHIP_TTL = '7d';
// Parents shouldn't have to type the code all the time; changing the code already revokes sessions.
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

  // Same message for wrong email or password, so we don't reveal which emails exist.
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
  const codeVersion = await validateAccessCode(code);
  return {
    token: sign({ role: 'member', codeVersion }, MEMBER_TTL),
    role: 'member',
  };
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}
