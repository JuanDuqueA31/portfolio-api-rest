import { BaseError } from './base-error.js';
import { ErrorCode } from './error-codes.js';

export class InternalServerException extends BaseError {
  constructor(message: string, cause?: unknown, details?: Record<string, unknown>) {
    super({
      code: ErrorCode.INTERNAL_SERVER_ERROR,
      httpStatus: 500,
      message,
      severity: 'CRITICAL',
      isOperational: false,
      exposeMessage: false,
      shouldAlert: true,
      details,
      cause,
    });
  }
}
export class BusinessException extends BaseError {
  constructor(
    message: string,
    code: string = ErrorCode.BUSINESS_RULE_VIOLATION,
    details?: Record<string, unknown>,
  ) {
    super({
      code,
      httpStatus: 422,
      message,
      severity: 'WARN',
      isOperational: true,
      exposeMessage: true,
      details,
    });
  }
}

export class ValidationException extends BaseError {
  constructor(
    message: string,
    details?: Record<string, unknown>,
    code: string = ErrorCode.VALIDATION_ERROR,
  ) {
    super({
      code,
      httpStatus: 400,
      message,
      severity: 'WARN',
      isOperational: true,
      exposeMessage: true,
      details,
    });
  }
}

export class AuthenticationException extends BaseError {
  constructor(message = 'Authentication failed', code: string = ErrorCode.AUTHENTICATION_FAILED) {
    super({
      code,
      httpStatus: 401,
      message,
      severity: 'WARN',
      isOperational: true,
      exposeMessage: true,
    });
  }
}

export class AuthorizationException extends BaseError {
  constructor(message = 'Access denied', code: string = ErrorCode.AUTHORIZATION_DENIED) {
    super({
      code,
      httpStatus: 403,
      message,
      severity: 'WARN',
      isOperational: true,
      exposeMessage: true,
    });
  }
}

export class NotFoundException extends BaseError {
  constructor(
    message: string,
    code: string = ErrorCode.NOT_FOUND,
    details?: Record<string, unknown>,
  ) {
    super({
      code,
      httpStatus: 404,
      message,
      severity: 'WARN',
      isOperational: true,
      exposeMessage: true,
      details,
    });
  }
}

export class ConflictException extends BaseError {
  constructor(
    message: string,
    code: string = ErrorCode.CONFLICT,
    details?: Record<string, unknown>,
  ) {
    super({
      code,
      httpStatus: 409,
      message,
      severity: 'WARN',
      isOperational: true,
      exposeMessage: true,
      details,
    });
  }
}

export class TooManyRequestsException extends BaseError {
  constructor(
    message: string,
    code: string = ErrorCode.TOO_MANY_REQUESTS,
    details?: Record<string, unknown>,
  ) {
    super({
      code,
      httpStatus: 429,
      message,
      severity: 'WARN',
      isOperational: true,
      exposeMessage: true,
      details,
    });
  }
}

export class DatabaseException extends BaseError {
  constructor(message: string, cause?: unknown, details?: Record<string, unknown>) {
    super({
      code: ErrorCode.DATABASE_ERROR,
      httpStatus: 503,
      message,
      severity: 'ERROR',
      isOperational: false,
      exposeMessage: false,
      shouldAlert: true,
      details,
      cause,
    });
  }
}

export class ExternalServiceException extends BaseError {
  constructor(message: string, cause?: unknown, details?: Record<string, unknown>) {
    super({
      code: ErrorCode.EXTERNAL_SERVICE_ERROR,
      httpStatus: 502,
      message,
      severity: 'ERROR',
      isOperational: true,
      exposeMessage: false,
      shouldAlert: true,
      details,
      cause,
    });
  }
}

export class InfrastructureException extends BaseError {
  constructor(message: string, cause?: unknown, details?: Record<string, unknown>) {
    super({
      code: ErrorCode.INFRASTRUCTURE_ERROR,
      httpStatus: 500,
      message,
      severity: 'CRITICAL',
      isOperational: false,
      exposeMessage: false,
      shouldAlert: true,
      details,
      cause,
    });
  }
}
