import { Router } from 'express';
import type { PrismaClient } from '../../db/generated/prisma/client.js';
import { DatabaseException } from '../../../shared/errors/domain-errors.js';

export function createHealthRouter(prisma: Pick<PrismaClient, '$queryRaw'>): Router {
  const router = Router();

  router.get('/health', async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch (cause) {
      // Express 5 envía el error al error handler central.
      throw new DatabaseException('Health check failed', cause);
    }

    res.json({ success: true, data: { status: 'ok', database: 'up' } });
  });

  return router;
}
