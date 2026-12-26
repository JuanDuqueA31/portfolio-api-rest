// src/config/cookies.test.ts
import { describe, it, expect } from 'vitest';
import { buildCookieConfig, REFRESH_TOKEN_PATH } from './cookies.js';

const baseEnv = {
  NODE_ENV: 'development' as const,
  COOKIE_DOMAIN: undefined,
  ACCESS_TOKEN_TTL_MINUTES: 15,
  REFRESH_TOKEN_TTL_DAYS: 30,
};

describe('buildCookieConfig', () => {
  it('uses non-secure cookies in development', () => {
    const config = buildCookieConfig(baseEnv);

    expect(config.access.secure).toBe(false);
    expect(config.access.httpOnly).toBe(true);
    expect(config.access.sameSite).toBe('lax');
  });

  it('uses secure cookies in production', () => {
    const config = buildCookieConfig({ ...baseEnv, NODE_ENV: 'production' });

    expect(config.access.secure).toBe(true);
    expect(config.refresh.secure).toBe(true);
  });

  it('restricts the refresh cookie to its endpoint', () => {
    const config = buildCookieConfig(baseEnv);

    expect(config.refresh.path).toBe(REFRESH_TOKEN_PATH);
    expect(config.access.path).toBe('/');
  });

  it('computes lifetimes in milliseconds and omits maxAge when clearing', () => {
    const config = buildCookieConfig(baseEnv);

    expect(config.access.maxAge).toBe(15 * 60_000);
    expect(config.clear.access).not.toHaveProperty('maxAge');
    expect(config.clear.refresh).not.toHaveProperty('maxAge');
  });
});