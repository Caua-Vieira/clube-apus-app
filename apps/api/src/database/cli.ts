// Roda o CLI do TypeORM via tsx sem depender do caminho do node_modules, que no monorepo fica na raiz.
import 'reflect-metadata';
require('typeorm/cli.js');
