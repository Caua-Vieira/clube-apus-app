/**
 * Roda o CLI do TypeORM (migrations) com suporte a TypeScript via tsx,
 * sem depender do caminho do node_modules (que no monorepo fica na raiz).
 * Os argumentos são repassados: tsx src/database/cli.ts migration:run -d ...
 */
import 'reflect-metadata';
require('typeorm/cli.js');
