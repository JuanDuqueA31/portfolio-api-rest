import {
  ConflictException,
  DatabaseException,
  NotFoundException,
} from '../../../../shared/errors/domain-errors.js';
import { ErrorCode } from '../../../../shared/errors/error-codes.js';
import type { ErrorMapper } from '../error-mapper.js';

const KNOWN_REQUEST_ERROR = 'PrismaClientKnownRequestError';
const INITIALIZATION_ERROR = 'PrismaClientInitializationError';
const PRISMA_CODE_PATTERN = /^P\d{4}$/;

export interface PrismaKnownError {
  code: string;
  meta?: Record<string, unknown>;
}

function errorName(error: object): string | undefined {
  const named = error as { name?: unknown; constructor?: { name?: string } };
  return typeof named.name === 'string' ? named.name : named.constructor?.name;
}

// Lee un error de Prisma con código (P2002, P2025...) sin depender del paquete.
export function readPrismaKnownError(error: unknown): PrismaKnownError | null {
  if (typeof error !== 'object' || error === null) return null;
  if (errorName(error) !== KNOWN_REQUEST_ERROR) return null;

  const { code, meta } = error as { code?: unknown; meta?: unknown };
  if (typeof code !== 'string' || !PRISMA_CODE_PATTERN.test(code)) return null;

  return {
    code,
    meta: typeof meta === 'object' && meta !== null ? (meta as Record<string, unknown>) : undefined,
  };
}

export const prismaErrorMapper: ErrorMapper = (error) => {
  if (typeof error === 'object' && error !== null && errorName(error) === INITIALIZATION_ERROR) {
    return new DatabaseException('Database connection failed', error);
  }

  const known = readPrismaKnownError(error);
  if (!known) return null;

  switch (known.code) {
    case 'P2002':
      // Violación de unique. Un módulo puede mapear un campo concreto antes
      // (por ejemplo, email -> EMAIL_ALREADY_REGISTERED).
      return new ConflictException('Unique constraint violated', ErrorCode.CONFLICT, {
        fields: known.meta?.target,
      });
    case 'P2025':
      return new NotFoundException('Record not found', ErrorCode.NOT_FOUND);
    default:
      return new DatabaseException('Unexpected database error', error, { prismaCode: known.code });
  }
};
