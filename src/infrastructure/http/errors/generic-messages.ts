import { ErrorCode } from '../../../shared/errors/error-codes.js';

export const GENERIC_USER_MESSAGES: Record<string, string> = {
  [ErrorCode.VALIDATION_ERROR]: 'Los datos enviados no son válidos',
  [ErrorCode.BUSINESS_RULE_VIOLATION]: 'La operación no se puede completar',
  [ErrorCode.AUTHENTICATION_FAILED]: 'Debes iniciar sesión para continuar',
  [ErrorCode.AUTHORIZATION_DENIED]: 'No tienes permiso para realizar esta acción',
  [ErrorCode.NOT_FOUND]: 'El recurso solicitado no existe',
  [ErrorCode.CONFLICT]: 'La operación entra en conflicto con un recurso existente',
  [ErrorCode.TOO_MANY_REQUESTS]: 'Demasiadas solicitudes, inténtalo más tarde',
  [ErrorCode.DATABASE_ERROR]: 'El servicio no está disponible temporalmente',
  [ErrorCode.EXTERNAL_SERVICE_ERROR]: 'Un servicio externo no responde, inténtalo más tarde',
  [ErrorCode.INFRASTRUCTURE_ERROR]: 'El servicio no está disponible temporalmente',
  [ErrorCode.INTERNAL_SERVER_ERROR]: 'Ocurrió un error inesperado',
};
