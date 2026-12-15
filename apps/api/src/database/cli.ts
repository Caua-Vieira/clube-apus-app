/**
 * Runs the TypeORM CLI (migrations) with TypeScript support via tsx, without
 * depending on the node_modules path (which lives at the repo root in the monorepo).
 * Arguments are forwarded: tsx src/database/cli.ts migration:run -d ...
 */
import 'reflect-metadata';
require('typeorm/cli.js');
