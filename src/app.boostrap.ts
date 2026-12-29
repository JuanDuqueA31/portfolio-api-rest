import type { Express } from 'express';
import { loadEnv, type Env } from './config/env.js';
import { createLogger, type Logger } from './infrastructure/logger/logger.js';
import { createPrismaClient } from './infrastructure/db/prisma.client.js';
import type { PrismaClient } from './infrastructure/db/generated/prisma/client.js';
import { LogAlertNotifier } from './infrastructure/alerts/log-alert-notifier.js';
import { createApp } from './infrastructure/http/app.js';
import type { ErrorMapper } from './infrastructure/http/errors/error-mapper.js';
import { zodErrorMapper } from './infrastructure/http/errors/mappers/zod.mapper.js';
import { jsonSyntaxErrorMapper } from './infrastructure/http/errors/mappers/json-syntax.mapper.js';
import { prismaErrorMapper } from './infrastructure/http/errors/mappers/prisma.mapper.js';
import { authRouter } from './modules/auth/presentation/auth.router.js';

export interface Application {
  app: Express;
  env: Env;
  logger: Logger;
  prisma: PrismaClient;
}

export function buildApplication(): Application {
  const env = loadEnv();
  const logger = createLogger(env);
  const prisma = createPrismaClient(env);
  const alertNotifier = new LogAlertNotifier(logger);

  // Los mapeadores de módulo van primero; los genéricos al final.
  // Cuando exista auth: ...authErrorMappers, desde modules/auth/presentation/errors/
  const mappers: ErrorMapper[] = [zodErrorMapper, jsonSyntaxErrorMapper, prismaErrorMapper];

  const routers = [
    {
      path: '/api/auth',
      router: authRouter,
    },
  ];

  const app = createApp({ env, logger, prisma, alertNotifier, mappers, routers });

  return { app, env, logger, prisma };
}
