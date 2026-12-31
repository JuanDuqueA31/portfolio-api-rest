import 'dotenv/config';
import { buildApplication } from './app.boostrap.js';

const SHUTDOWN_TIMEOUT_MS = 10_000;

function main(): void {
  const { app, env, logger, prisma } = buildApplication();

  const server = app.listen(env.PORT, () => {
    logger.info({ port: env.PORT, environment: env.NODE_ENV }, 'Server listening');
  });

  let shuttingDown = false;

  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info({ signal }, 'Shutting down');

    // Si hay peticiones colgadas, forzamos la salida para que Docker no espere de más.
    const forceExit = setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS);
    forceExit.unref();

    server.close(async () => {
      try {
        await prisma.$disconnect();
      } finally {
        process.exit(0);
      }
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  process.on('uncaughtException', (error) => {
    logger.fatal({ err: error }, 'Uncaught exception');
    process.exit(1);
  });

  process.on('unhandledRejection', (reason) => {
    // Un rechazo no manejado deja el proceso en un estado incierto: se sale igual que con una excepción.
    logger.fatal({ err: reason }, 'Unhandled promise rejection');
    process.exit(1);
  });
}

try {
  main();
} catch (error) {
  // Si falla la configuración, el logger aún puede no existir.
  console.error('Failed to start the server:', error);
  process.exit(1);
}
