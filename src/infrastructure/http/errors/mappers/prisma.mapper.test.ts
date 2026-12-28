import { describe, it, expect } from 'vitest';
import { prismaErrorMapper } from './prisma.mapper.js';

class PrismaClientKnownRequestError extends Error {
  constructor(
    message: string,
    public code: string,
    public meta?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'PrismaClientKnownRequestError';
  }
}

class PrismaClientInitializationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PrismaClientInitializationError';
  }
}

describe('prismaErrorMapper', () => {
  it('maps P2002 to CONFLICT (409)', () => {
    const error = prismaErrorMapper(
      new PrismaClientKnownRequestError('unique', 'P2002', { target: ['email'] }),
    );

    expect(error?.code).toBe('CONFLICT');
    expect(error?.httpStatus).toBe(409);
    expect(error?.details).toEqual({ fields: ['email'] });
  });

  it('maps P2025 to NOT_FOUND (404)', () => {
    const error = prismaErrorMapper(new PrismaClientKnownRequestError('missing', 'P2025'));

    expect(error?.code).toBe('NOT_FOUND');
    expect(error?.httpStatus).toBe(404);
  });

  it('maps other known codes to DATABASE_ERROR and keeps the Prisma code internally', () => {
    const error = prismaErrorMapper(new PrismaClientKnownRequestError('fk', 'P2003'));

    expect(error?.code).toBe('DATABASE_ERROR');
    expect(error?.httpStatus).toBe(503);
    expect(error?.details).toEqual({ prismaCode: 'P2003' });
  });

  it('maps connection failures to DATABASE_ERROR', () => {
    const error = prismaErrorMapper(new PrismaClientInitializationError('down'));

    expect(error?.code).toBe('DATABASE_ERROR');
  });

  it('ignores errors that are not from Prisma', () => {
    expect(prismaErrorMapper(new Error('something else'))).toBeNull();
    expect(prismaErrorMapper('string error')).toBeNull();
  });
});
