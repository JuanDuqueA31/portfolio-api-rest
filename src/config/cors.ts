// src/config/cors.ts
import type { CorsOptions } from 'cors';
import type { Env } from './env.js';

type CorsEnv = Pick<Env, 'CORS_ORIGINS'>;

export function buildCorsOptions(env: CorsEnv): CorsOptions {
  const allowedOrigins = new Set(env.CORS_ORIGINS);

  return {
    origin(origin, callback) {
      // Sin cabecera Origin: peticiones de servidor o de herramientas como curl.
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Request-Id'],
    exposedHeaders: ['X-Request-Id'],
    maxAge: 600,
  };
}