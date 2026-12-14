import 'reflect-metadata';
import { DataSource } from 'typeorm';

import { env } from '../config/env';
import { AnexoEvento } from '../entities/AnexoEvento';
import { Aviso } from '../entities/Aviso';
import { ConfigClube } from '../entities/ConfigClube';
import { Evento } from '../entities/Evento';
import { UsuarioDirecao } from '../entities/UsuarioDirecao';

const usaSsl = /sslmode=require/.test(env.DATABASE_URL);

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: env.DATABASE_URL,
  ssl: usaSsl ? { rejectUnauthorized: false } : false,
  entities: [UsuarioDirecao, Evento, AnexoEvento, Aviso, ConfigClube],
  migrations: [__dirname + '/migrations/*.{ts,js}'],
  // O schema muda só por migration, nunca automaticamente.
  synchronize: false,
  logging: env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
});
