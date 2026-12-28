// src/modules/auth/presentation/errors/auth-error.presentation.ts
import type { ErrorMapper } from '../../../../infrastructure/http/errors/error-mapper.js';
import { readPrismaKnownError } from '../../../../infrastructure/http/errors/mappers/prisma.mapper.js';
import { ConflictException } from '../../../../shared/errors/domain-errors.js';
import { AuthErrorCode } from '../../domain/errors/auth-error-codes.js';

export const authUserMessages: Record<string, string> = {
  [AuthErrorCode.INVALID_CREDENTIALS]: 'Correo o contraseña incorrectos',
  [AuthErrorCode.EMAIL_ALREADY_REGISTERED]: 'Ya existe una cuenta con ese correo',
  [AuthErrorCode.ACCOUNT_NOT_VERIFIED]: 'Debes verificar tu correo para entrar',
  [AuthErrorCode.AUTH_CODE_INVALID]: 'El código no es válido',
  [AuthErrorCode.AUTH_CODE_EXPIRED]: 'El código ha caducado, solicita uno nuevo',
  [AuthErrorCode.AUTH_CODE_ATTEMPTS_EXCEEDED]: 'Demasiados intentos, la operación se ha cancelado',
  [AuthErrorCode.AUTH_CODE_ISSUANCE_BLOCKED]:
    'Has solicitado demasiados códigos, espera antes de reintentar',
};

// Un P2002 sobre el campo email se traduce a un error de negocio concreto.
// Va antes del mapeador genérico de Prisma en la lista de mapeadores.
export const emailAlreadyRegisteredMapper: ErrorMapper = (error) => {
  const known = readPrismaKnownError(error);
  if (!known || known.code !== 'P2002') return null;

  const target = known.meta?.target;
  const fields = Array.isArray(target) ? target : [target];
  if (!fields.includes('email')) return null;

  return new ConflictException('Email already registered', AuthErrorCode.EMAIL_ALREADY_REGISTERED);
};

export const authErrorMappers: ErrorMapper[] = [emailAlreadyRegisteredMapper];
