import { createApp } from './app';
import { config } from './config';
import { logger } from './utils/logger';
import { prisma } from './utils/prisma';

const app = createApp();

const server = app.listen(config.port, () => {
  logger.info(`=======================================================`);
  logger.info(`🚀 JANASATHI Civic Tech Backend Server running on port ${config.port}`);
  logger.info(`📍 Region: ${config.regional.defaultDistrict}, ${config.regional.defaultState}`);
  logger.info(`🌐 Environment: ${config.nodeEnv}`);
  logger.info(`🤖 AI Assistant: ${config.ai.geminiApiKey ? 'Gemini Live' : 'Local Civic Knowledge Engine'}`);
  logger.info(`🛡️ Allowed CORS Origins: ${config.allowedOrigins.join(', ')}`);
  logger.info(`=======================================================`);
});

// Graceful Shutdown Manager
const gracefulShutdown = async (signal: string) => {
  logger.info(`[SHUTDOWN] ${signal} signal received. Closing HTTP server...`);

  server.close(async () => {
    logger.info('[SHUTDOWN] HTTP server closed.');
    try {
      await prisma.$disconnect();
      logger.info('[SHUTDOWN] Database connections closed cleanly.');
      process.exit(0);
    } catch (err) {
      logger.error('[SHUTDOWN] Error disconnecting Prisma client:', err);
      process.exit(1);
    }
  });

  // Force exit after 10-second timeout if hanging requests exist
  setTimeout(() => {
    logger.error('[SHUTDOWN] Forceful shutdown initiated due to timeout.');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('unhandledRejection', (reason: any) => {
  logger.error('[PROCESS] Unhandled Rejection at Promise:', reason?.stack || reason);
});

process.on('uncaughtException', (err: Error) => {
  logger.error('[PROCESS] Uncaught Exception thrown:', err.stack || err);
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});
