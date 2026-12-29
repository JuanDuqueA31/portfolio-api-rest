import type { PrismaClient } from '../generated/prisma/client.js';
import type { UnitOfWork } from '../../../shared/app/unit-of-work.js';
import type { PrismaTransactionClient } from '../prisma.client.js';

export class PrismaUnitOfWork implements UnitOfWork<PrismaTransactionClient> {
  constructor(private readonly prisma: PrismaClient) {}

  // Si el trabajo lanza un error, Prisma revierte toda la transacción.
  // El error se propaga sin cambios para que lo clasifique el error handler.
  run<T>(work: (context: PrismaTransactionClient) => Promise<T>): Promise<T> {
    return this.prisma.$transaction((tx) => work(tx));
  }
}
