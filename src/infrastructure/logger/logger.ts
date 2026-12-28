// src/infrastructure/logger/logger.ts
import { randomUUID } from 'node:crypto';
import pino from 'pino';
import { pinoHttp } from 'pino-http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Env } from '../../config/env.js';

type LoggerEnv = Pick<Env, 'SERVICE_NAME' | 'NODE_ENV' | 'LOG_LEVEL'>;

export type Logger = pino.Logger;

const MAX_REQUEST_ID_LENGTH = 128;

export function createLogger(env: LoggerEnv): Logger {
  return pino({
    level: env.LOG_LEVEL,
    base: { service: env.SERVICE_NAME, environment: env.NODE_ENV },
    messageKey: 'message',
    timestamp: () => `,"timestamp":"${new Date().toISOString()}"`,
    formatters: {
      level: (label) => ({ level: label.toUpperCase() }),
    },
    redact: {
      paths: [
        'req.headers.cookie',
        'req.headers.authorization',
        'password',
        '*.password',
        '*.token',
        '*.passwordHash',
      ],
      censor: '[REDACTED]',
    },
  });
}

export function createHttpLogger(logger: Logger) {
  return pinoHttp({
    logger,
    genReqId: (req: IncomingMessage, res: ServerResponse) => {
      const incoming = req.headers['x-request-id'];
      const requestId =
        typeof incoming === 'string' &&
        incoming.length > 0 &&
        incoming.length <= MAX_REQUEST_ID_LENGTH
          ? incoming
          : randomUUID();

      res.setHeader('X-Request-Id', requestId);
      return requestId;
    },
  });
}
