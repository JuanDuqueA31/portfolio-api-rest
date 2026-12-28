// src/infrastructure/logger/logger.test.ts
import { describe, it, expect } from 'vitest';
import { Writable } from 'node:stream';
import pino from 'pino';

describe('logger format', () => {
  it('writes the level in uppercase and the service/environment base fields', () => {
    const lines: string[] = [];
    const stream = new Writable({
      write(chunk, _enc, cb) {
        lines.push(chunk.toString());
        cb();
      },
    });

    const logger = pino(
      {
        base: { service: 'artemisas-api', environment: 'test' },
        messageKey: 'message',
        formatters: { level: (label) => ({ level: label.toUpperCase() }) },
        timestamp: () => `,"timestamp":"${new Date().toISOString()}"`,
      },
      stream,
    );

    logger.error('boom');
    const entry = JSON.parse(lines[0]);

    expect(entry.level).toBe('ERROR');
    expect(entry.service).toBe('artemisas-api');
    expect(entry.message).toBe('boom');
    expect(entry.timestamp).toBeDefined();
  });
});
