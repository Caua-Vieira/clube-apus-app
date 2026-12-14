import 'reflect-metadata';

import { criarApp } from './app';
import { env } from './config/env';
import { AppDataSource } from './database/data-source';

async function iniciar() {
  await AppDataSource.initialize();

  const app = criarApp();
  // 0.0.0.0 para o celular na mesma rede Wi-Fi conseguir chamar a API no PC.
  app.listen(env.PORT, '0.0.0.0', () => {
    console.log(`API do Clube APUS rodando na porta ${env.PORT}`);
  });
}

iniciar().catch((erro) => {
  console.error('Falha ao iniciar a API:', erro);
  process.exit(1);
});
