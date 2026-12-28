import { describe, it, expect, vi } from 'vitest';
import type { Request, Response, NextFunction } from 'express';

import { createErrorHandler } from './error-handler.js';
import { GENERIC_USER_MESSAGES } from './generic-messages.js';
import {
  BusinessException,
  ValidationException,
  InternalServerException,
} from '../../../shared/errors/domain-errors.js';
import { AuthErrorCode } from '../../../modules/auth/domain/errors/auth-error-codes.js';
import type { Logger } from '../../logger/logger.js';

function mockLogger() {
  return {
    warn: vi.fn(),
    error: vi.fn(),
    fatal: vi.fn(),
  } as unknown as Logger & {
    warn: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
    fatal: ReturnType<typeof vi.fn>;
  };
}

function mockRequest(): Request {
  return {} as Request;
}

function mockNext(): NextFunction {
  const next = vi.fn();

  return next as unknown as NextFunction;
}

function mockResponse(headers: Record<string, string> = { 'X-Request-Id': 'req-123' }) {
  const res = {
    headersSent: false,
    locals: {},
    getHeader: (name: string) => headers[name],
    status: vi.fn(),
    json: vi.fn(),
  };

  res.status.mockReturnValue(res);

  return res as unknown as Response & {
    status: ReturnType<typeof vi.fn>;
    json: ReturnType<typeof vi.fn>;
  };
}

function setup(overrides: Partial<Parameters<typeof createErrorHandler>[0]> = {}) {
  const logger = mockLogger();

  const alertNotifier = {
    notify: vi.fn().mockResolvedValue(undefined),
  };

  const handler = createErrorHandler({
    mappers: [],
    messages: {
      ...GENERIC_USER_MESSAGES,
      ...authMessagesForTests(),
    },
    alertNotifier,
    logger,
    ...overrides,
  });

  return { handler, logger, alertNotifier };
}

function authMessagesForTests() {
  return {
    [AuthErrorCode.AUTH_CODE_INVALID]: 'El código no es válido',
  };
}

describe('createErrorHandler', () => {
  it('responds with the standard shape and the catalog message for domain errors', async () => {
    const { handler, logger } = setup();
    const res = mockResponse();
    const next = mockNext();

    await handler(
      new BusinessException('internal text', AuthErrorCode.AUTH_CODE_INVALID),
      mockRequest(),
      res,
      next,
    );

    expect(res.status).toHaveBeenCalledWith(422);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: {
        code: 'AUTH_CODE_INVALID',
        message: 'El código no es válido',
        traceId: 'req-123',
      },
    });

    expect(logger.warn).toHaveBeenCalled();
  });

  it('exposes details only for operational, exposable errors', async () => {
    const { handler } = setup();
    const res = mockResponse();

    await handler(
      new ValidationException('Invalid', {
        fields: [{ path: 'email' }],
      }),
      mockRequest(),
      res,
      mockNext(),
    );

    expect(res.json.mock.calls[0][0].error.details).toEqual({
      fields: [{ path: 'email' }],
    });
  });

  it('hides internals for unknown errors and alerts', async () => {
    const { handler, logger, alertNotifier } = setup({
      mappers: [],
    });

    const res = mockResponse();

    await handler(new Error('db password is abc'), mockRequest(), res, mockNext());

    expect(res.status).toHaveBeenCalledWith(500);

    const body = res.json.mock.calls[0][0];

    expect(body.error.code).toBe('INTERNAL_SERVER_ERROR');

    expect(body.error.message).toBe(GENERIC_USER_MESSAGES.INTERNAL_SERVER_ERROR);

    expect(JSON.stringify(body)).not.toContain('abc');

    expect(logger.fatal).toHaveBeenCalled();

    expect(alertNotifier.notify).toHaveBeenCalledWith(
      expect.objectContaining({
        code: 'INTERNAL_SERVER_ERROR',
      }),
    );
  });

  it('uses the first mapper that recognizes the error', async () => {
    const first = (error: unknown) => (error === 'x' ? new ValidationException('first') : null);

    const second = () => new InternalServerException('second');

    const { handler } = setup({
      mappers: [first, second],
    });

    const res = mockResponse();

    await handler('x', mockRequest(), res, mockNext());

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('delegates to Express when headers were already sent', async () => {
    const { handler } = setup();
    const res = mockResponse();

    res.headersSent = true;

    const next = mockNext();
    const err = new Error('late');

    await handler(err, mockRequest(), res, next);

    expect(next).toHaveBeenCalledWith(err);
    expect(res.json).not.toHaveBeenCalled();
  });

  it('still responds when alert delivery fails', async () => {
    const { handler, logger } = setup({
      alertNotifier: {
        notify: vi.fn().mockRejectedValue(new Error('webhook down')),
      },
    });

    const res = mockResponse();

    await handler(new InternalServerException('boom'), mockRequest(), res, mockNext());

    expect(res.status).toHaveBeenCalledWith(500);

    expect(logger.error).toHaveBeenCalledWith(expect.anything(), 'Alert delivery failed');
  });
});
