import 'reflect-metadata';
import { DataSource } from 'typeorm';

import { env } from '../config/env';
import { Announcement } from '../entities/Announcement';
import { ClubSettings } from '../entities/ClubSettings';
import { Event } from '../entities/Event';
import { EventAttachment } from '../entities/EventAttachment';
import { LeadershipUser } from '../entities/LeadershipUser';

const useSsl = /sslmode=require/.test(env.DATABASE_URL);

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: env.DATABASE_URL,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
  entities: [LeadershipUser, Event, EventAttachment, Announcement, ClubSettings],
  migrations: [__dirname + '/migrations/*.{ts,js}'],
  // The schema only changes through migrations, never automatically.
  synchronize: false,
  logging: env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
});
