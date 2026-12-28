import type { ErrorRequestHandler, RequestHandler } from 'express';
import type { Logger } from '../../logger/logger.js';
import type { AlertNotifier } from '../../../shared/app/alert-notifier.js';
import { BaseError } from '../../../shared/errors/base-error.js';
import {
  InternalServerException,
  NotFoundException,
} from '../../../shared/errors/domain-errors.js';
import { ErrorCode } from '../../../shared/errors/error-codes.js';
import { GENERIC_USER_MESSAGES } from './generic-messages.js';
import type { ErrorMapper } from './error-mapper.js';

export interface ErrorHandlerDependencies {
  mappers: ErrorMapper[];
  messages: Record<string, string>;
  alertNotifier: AlertNotifier;
  logger: Logger;
}

export interface ErrorResponseBody {
  success: false;
  error: {
    code: string;
    message: string;
    traceId: string;
    details?: Record<string, unknown>;
  };
}

// Clasifica cualquier error en una excepción de la aplicación.
export function classifyError(error: unknown, mappers: ErrorMapper[]): BaseError {
  if (error instanceof BaseError) return error;

  for (const mapper of mappers) {
    const mapped = mapper(error);
    if (mapped) return mapped;
  }

  return new InternalServerException('Unhandled error', error);
}

function logError(logger: Logger, error: BaseError, context: Record<string, unknown>): void {
  const entry = {
    ...context,
    code: error.code,
    httpStatus: error.httpStatus,
    exception: {
      type: error.name,
      message: error.message,
      ...(error.isOperational ? {} : { stack: error.stack, cause: describeCause(error.cause) }),
    },
    details: error.details,
  };

  if (error.severity === 'CRITICAL') {
    logger.fatal(entry, error.message);
  } else if (error.severity === 'ERROR') {
    logger.error(entry, error.message);
  } else {
    logger.warn(entry, error.message);
  }
}

function describeCause(cause: unknown): string | undefined {
  if (cause instanceof Error) return `${cause.name}: ${cause.message}`;
  return cause === undefined ? undefined : String(cause);
}

export function createErrorHandler(deps: ErrorHandlerDependencies): ErrorRequestHandler {
  return async (err, req, res, next) => {
    // Si la respuesta ya empezó, Express necesita que se delegue al handler por defecto.
    if (res.headersSent) {
      return next(err);
    }

    const error = classifyError(err, deps.mappers);
    const correlationId = String(res.getHeader('X-Request-Id') ?? req.id ?? 'unknown');
    const context = {
      correlationId,
      userId: res.locals.userId,
      operation: res.locals.operation,
    };

    logError(deps.logger, error, context);

    if (error.shouldAlert) {
      try {
        await deps.alertNotifier.notify({
          code: error.code,
          message: error.message,
          severity: error.severity,
          correlationId,
          operation: res.locals.operation,
        });
      } catch (alertError) {
        // Una alerta caída no debe impedir responder al cliente.
        deps.logger.error(
          { correlationId, alertError: describeCause(alertError) },
          'Alert delivery failed',
        );
      }
    }

    const message =
      deps.messages[error.code] ??
      deps.messages[ErrorCode.INTERNAL_SERVER_ERROR] ??
      GENERIC_USER_MESSAGES[ErrorCode.INTERNAL_SERVER_ERROR];

    // Solo se exponen detalles de errores operacionales (validación, negocio).
    const exposeDetails = error.exposeMessage && error.details !== undefined;

    const body: ErrorResponseBody = {
      success: false,
      error: {
        code: error.code,
        message,
        traceId: correlationId,
        ...(exposeDetails ? { details: error.details } : {}),
      },
    };

    res.status(error.httpStatus).json(body);
  };
}

export const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(new NotFoundException('Route not found', ErrorCode.NOT_FOUND));
};
