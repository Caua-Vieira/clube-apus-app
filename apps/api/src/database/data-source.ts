import 'reflect-metadata';
import { DataSource } from 'typeorm';

import { env } from '../config/env';
import { Announcement } from '../entities/Announcement';
import { ClubSettings } from '../entities/ClubSettings';
import { Event } from '../entities/Event';
import { EventAttachment } from '../entities/EventAttachment';
import { LeadershipUser } from '../entities/LeadershipUser';
import { PushDevice } from '../entities/PushDevice';

const useSsl = /sslmode=require/.test(env.DATABASE_URL);

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: env.DATABASE_URL,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
  entities: [LeadershipUser, Event, EventAttachment, Announcement, ClubSettings, PushDevice],
  migrations: [__dirname + '/migrations/*.{ts,js}'],
  synchronize: false,
  logging: env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
});
