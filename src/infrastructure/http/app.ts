// src/infrastructure/http/app.ts
import express, { type Express, type Router } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import type { Env } from '../../config/env.js';
import { buildCorsOptions } from '../../config/cors.js';
import { createHttpLogger, type Logger } from '../logger/logger.js';
import type { PrismaClient } from '../db/generated/prisma/client.js';
import type { AlertNotifier } from '../../shared/app/alert-notifier.js';
import type { ErrorMapper } from './errors/error-mapper.js';
import { createErrorHandler, notFoundHandler } from './errors/error-handler.js';
import { GENERIC_USER_MESSAGES } from './errors/generic-messages.js';
import { createHealthRouter } from './routes/health.route.js';

export interface MountedRouter {
  path: string;
  router: Router;
}

export interface AppDependencies {
  env: Pick<Env, 'CORS_ORIGINS'>;
  logger: Logger;
  prisma: Pick<PrismaClient, '$queryRaw'>;
  alertNotifier: AlertNotifier;
  mappers: ErrorMapper[];
  routers: MountedRouter[];
}

export function createApp(deps: AppDependencies): Express {
  const app = express();

  // El orden importa: logging primero, error handling al final.
  app.use(createHttpLogger(deps.logger));
  app.use(helmet());
  app.use(cors(buildCorsOptions(deps.env)));
  app.use(cookieParser());
  app.use(express.json({ limit: '100kb' }));

  app.use(createHealthRouter(deps.prisma));

  for (const { path, router } of deps.routers) {
    app.use(path, router);
  }

  app.use(notFoundHandler);
  app.use(
    createErrorHandler({
      mappers: deps.mappers,
      messages: GENERIC_USER_MESSAGES,
      alertNotifier: deps.alertNotifier,
      logger: deps.logger,
    }),
  );

  return app;
}
