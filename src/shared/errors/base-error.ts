import type { ErrorSeverity } from './error-codes.js';

export interface BaseErrorOptions {
  code: string;
  httpStatus: number;
  message: string;
  severity: ErrorSeverity;
  isOperational: boolean;
  exposeMessage: boolean;
  shouldAlert?: boolean;
  details?: Record<string, unknown>;
  cause?: unknown;
}

// src/shared/errors/base-error.ts
export abstract class BaseError extends Error {
  public readonly code: string;
  public readonly httpStatus: number;
  public readonly severity: ErrorSeverity;
  public readonly isOperational: boolean;
  public readonly exposeMessage: boolean;
  public readonly shouldAlert: boolean;
  public readonly details?: Record<string, unknown>;
  public readonly cause?: unknown;

  constructor(options: BaseErrorOptions) {
    super(options.message);
    this.name = new.target.name;
    this.code = options.code;
    this.httpStatus = options.httpStatus;
    this.severity = options.severity;
    this.isOperational = options.isOperational;
    this.exposeMessage = options.exposeMessage;
    this.shouldAlert = options.shouldAlert ?? false;
    this.details = options.details;
    this.cause = options.cause;

    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace?.(this, new.target);
  }
}
