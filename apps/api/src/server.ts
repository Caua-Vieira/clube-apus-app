import 'reflect-metadata';

import { createApp } from './app';
import { env } from './config/env';
import { AppDataSource } from './database/data-source';

async function start() {
  await AppDataSource.initialize();

  const app = createApp();
  // 0.0.0.0 para o celular na mesma rede Wi-Fi conseguir chamar a API no PC.
  app.listen(env.PORT, '0.0.0.0', () => {
    console.log(`API do Clube APUS rodando na porta ${env.PORT}`);
  });
}

start().catch((error) => {
  console.error('Falha ao iniciar a API:', error);
  process.exit(1);
});
