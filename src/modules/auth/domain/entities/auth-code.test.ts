// src/modules/auth/domain/entities/auth-code.entity.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { AuthCode, AuthCodeChannel, AuthCodePurpose, AuthCodeStatus } from './auth-code.entity.js';
import type { AuthCodeProps } from './auth-code.entity.js';

const NOW = new Date('2026-01-01T12:00:00Z');
const CORRECT_HASH = 'hash-of-123456';
const WRONG_HASH = 'hash-of-000000';

function captureError(fn: () => void): { code: string } {
  try {
    fn();
  } catch (error) {
    return error as { code: string };
  }
  throw new Error('Expected an error to be thrown');
}

function issueCode(overrides: Partial<AuthCodeProps> = {}): AuthCode {
  return AuthCode.issue({
    id: 'code-1',
    subject: 'user@example.com',
    channel: AuthCodeChannel.EMAIL,
    purpose: AuthCodePurpose.EMAIL_VERIFICATION,
    codeHash: CORRECT_HASH,
    ttlMinutes: 10,
    maxAttempts: 5,
    now: NOW,
    ...overrides,
  } as Parameters<typeof AuthCode.issue>[0]);
}

describe('AuthCode', () => {
  let code: AuthCode;

  beforeEach(() => {
    code = issueCode();
  });

  describe('issue', () => {
    it('starts pending, with zero attempts and an expiry based on the TTL', () => {
      const props = code.toPrimitives();

      expect(props.status).toBe(AuthCodeStatus.PENDING);
      expect(props.attempts).toBe(0);
      expect(props.expiresAt.getTime()).toBe(NOW.getTime() + 10 * 60_000);
      expect(props.consumedAt).toBeNull();
    });
  });

  describe('verify', () => {
    it('consumes the code when the hash matches', () => {
      code.verify(CORRECT_HASH, NOW);

      expect(code.status).toBe(AuthCodeStatus.CONSUMED);
      expect(code.toPrimitives().consumedAt).toEqual(NOW);
    });

    it('rejects a wrong code and counts the attempt', () => {
      const error = captureError(() => code.verify(WRONG_HASH, NOW));

      expect(error.code).toBe('AUTH_CODE_INVALID');
      expect(code.attempts).toBe(1);
      expect(code.status).toBe(AuthCodeStatus.PENDING);
    });

    it('locks the code and cancels the operation after max attempts', () => {
      for (let i = 0; i < 4; i++) {
        captureError(() => code.verify(WRONG_HASH, NOW));
      }

      const error = captureError(() => code.verify(WRONG_HASH, NOW));

      expect(error.code).toBe('AUTH_CODE_ATTEMPTS_EXCEEDED');
      expect(code.status).toBe(AuthCodeStatus.LOCKED);
    });

    it('does not accept the correct code once locked', () => {
      for (let i = 0; i < 5; i++) {
        captureError(() => code.verify(WRONG_HASH, NOW));
      }

      const error = captureError(() => code.verify(CORRECT_HASH, NOW));

      expect(error.code).toBe('AUTH_CODE_INVALID');
      expect(code.status).toBe(AuthCodeStatus.LOCKED);
    });

    it('expires the code when used after its TTL', () => {
      const later = new Date(NOW.getTime() + 11 * 60_000);

      const error = captureError(() => code.verify(CORRECT_HASH, later));

      expect(error.code).toBe('AUTH_CODE_EXPIRED');
      expect(code.status).toBe(AuthCodeStatus.EXPIRED);
    });

    it('cannot be reused after being consumed', () => {
      code.verify(CORRECT_HASH, NOW);

      const error = captureError(() => code.verify(CORRECT_HASH, NOW));

      expect(error.code).toBe('AUTH_CODE_INVALID');
    });
  });

  describe('restore', () => {
    it('rebuilds an entity from persisted state without resetting attempts', () => {
      const restored = AuthCode.restore({ ...code.toPrimitives(), attempts: 3 });

      expect(restored.attempts).toBe(3);
      expect(restored.status).toBe(AuthCodeStatus.PENDING);
    });
  });
});
