import 'reflect-metadata';

import { createApp } from './app';
import { env } from './config/env';
import { AppDataSource } from './database/data-source';

async function start() {
  await AppDataSource.initialize();

  const app = createApp();
  // Bind to 0.0.0.0 so a phone on the same Wi-Fi can reach the API running on the PC.
  app.listen(env.PORT, '0.0.0.0', () => {
    console.log(`Clube APUS API listening on port ${env.PORT}`);
  });
}

start().catch((error) => {
  console.error('Failed to start the API:', error);
  process.exit(1);
});
