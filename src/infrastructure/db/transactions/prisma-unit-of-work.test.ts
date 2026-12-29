// src/infrastructure/db/transactions/prisma-unit-of-work.test.ts
import { describe, it, expect, vi } from 'vitest';
import { PrismaUnitOfWork } from './prisma-unit-of-work.js';
import type { PrismaClient } from '../generated/prisma/client.js';

function fakePrisma() {
  const tx = { marker: 'tx-client' };
  const prisma = {
    $transaction: vi.fn((callback: (client: unknown) => Promise<unknown>) => callback(tx)),
  };
  return { prisma: prisma as unknown as PrismaClient, tx };
}

describe('PrismaUnitOfWork', () => {
  it('runs the work inside a transaction and returns its result', async () => {
    const { prisma, tx } = fakePrisma();
    const uow = new PrismaUnitOfWork(prisma);

    const result = await uow.run(async (context) => {
      expect(context).toBe(tx);
      return 42;
    });

    expect(result).toBe(42);
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
  });

  it('propagates errors from the work so the transaction is rolled back', async () => {
    const { prisma } = fakePrisma();
    const uow = new PrismaUnitOfWork(prisma);
    const failure = new Error('profile insert failed');

    await expect(uow.run(async () => Promise.reject(failure))).rejects.toBe(failure);
  });
});
