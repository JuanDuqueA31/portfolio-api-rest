// src/config/cookies.ts
import type { CookieOptions } from 'express';
import type { Env } from './env.js';

export const AUTH_COOKIES = {
  ACCESS: 'access_token',
  REFRESH: 'refresh_token',
} as const;

// El refresh token solo se envía a esta ruta, no en cada petición.
export const REFRESH_TOKEN_PATH = '/auth/refresh';

export interface CookieConfig {
  access: CookieOptions;
  refresh: CookieOptions;
  clear: { access: CookieOptions; refresh: CookieOptions };
}

type CookieEnv = Pick<
  Env,
  'NODE_ENV' | 'COOKIE_DOMAIN' | 'ACCESS_TOKEN_TTL_MINUTES' | 'REFRESH_TOKEN_TTL_DAYS'
>;

export function buildCookieConfig(env: CookieEnv): CookieConfig {
  const base: CookieOptions = {
    httpOnly: true,
    // En desarrollo, localhost sin HTTPS; en producción, siempre sobre HTTPS.
    secure: env.NODE_ENV === 'production',
    // Front y API en el mismo dominio en producción: 'lax' basta.
    // En localhost, puertos distintos cuentan como mismo sitio: 'lax' también.
    sameSite: 'lax',
    domain: env.COOKIE_DOMAIN,
    path: '/',
  };

  const access: CookieOptions = {
    ...base,
    maxAge: env.ACCESS_TOKEN_TTL_MINUTES * 60_000,
  };

  const refresh: CookieOptions = {
    ...base,
    path: REFRESH_TOKEN_PATH,
    maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60_000,
  };

  // Para borrar una cookie, el dominio y el path deben coincidir con los de creación.
  const { maxAge: _accessMaxAge, ...accessClear } = access;
  const { maxAge: _refreshMaxAge, ...refreshClear } = refresh;

  return {
    access,
    refresh,
    clear: { access: accessClear, refresh: refreshClear },
  };
}
