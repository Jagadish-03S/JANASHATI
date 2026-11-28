import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import rateLimit from 'express-rate-limit';
import { config } from './config';
import { prisma } from './utils/prisma';

// Patch Express Layer to handle unhandled async rejections cleanly in Express 4
const Layer = require('express/lib/router/layer');
const originalHandleRequest = Layer.prototype.handle_request;
Layer.prototype.handle_request = function (req: Request, res: Response, next: NextFunction) {
  const fn = this.handle;
  if (fn.length > 3) {
    return originalHandleRequest.call(this, req, res, next);
  }
  try {
    const result = fn(req, res, next);
    if (result && typeof result.then === 'function') {
      result.catch((err: any) => next(err));
    }
  } catch (err) {
    next(err);
  }
};

import authRoutes from './routes/auth.routes';
import servicesRoutes from './routes/services.routes';
import schemesRoutes from './routes/schemes.routes';
import complaintsRoutes from './routes/complaints.routes';
import communityRoutes from './routes/community.routes';
import aiRoutes from './routes/ai.routes';
import adminRoutes from './routes/admin.routes';
import notificationsRoutes from './routes/notifications.routes';
import uploadRoutes from './routes/upload.routes';
import { errorHandler } from './middleware/errorHandler';

export const createApp = (): Application => {
  const app = express();

  // Security Headers via Helmet
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      hidePoweredBy: true,
      noSniff: true,
      xssFilter: true,
    })
  );

  // Dynamic CORS Configuration
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow server-to-server, curl, non-browser clients or matched origins
        if (!origin || config.allowedOrigins.includes(origin) || config.nodeEnv !== 'production') {
          callback(null, true);
        } else {
          callback(new Error(`Origin ${origin} not permitted by JANASATHI CORS policy`));
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    })
  );

  // General API Rate Limiting
  const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests from this IP. Please try again later.' },
  });
  app.use('/api/', generalLimiter);

  // Strict Brute-Force Rate Limiting for Authentication Endpoints
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 30, // max 30 login/register attempts per 15 min window
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many authentication attempts. Please wait 15 minutes before trying again.',
    },
  });
  app.use('/api/auth/login', authLimiter);
  app.use('/api/auth/register', authLimiter);
  app.use('/api/auth/forgot-password', authLimiter);
  app.use('/api/auth/reset-password', authLimiter);

  // Body Parsing
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Logging
  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('combined'));
  }

  // Static uploads directory with cache control
  const uploadsPath = path.resolve(process.cwd(), 'uploads');
  app.use(
    '/uploads',
    express.static(uploadsPath, {
      maxAge: '1d',
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  // Comprehensive Healthcheck with Real Database Connectivity Verification
  app.get('/api/health', async (_req: Request, res: Response) => {
    let dbStatus = 'CONNECTED';
    let dbLatencyMs = 0;
    const start = Date.now();

    try {
      await prisma.$queryRaw`SELECT 1`;
      dbLatencyMs = Date.now() - start;
    } catch {
      dbStatus = 'DISCONNECTED';
    }

    const isHealthy = dbStatus === 'CONNECTED';
    const statusCode = isHealthy ? 200 : 503;

    res.status(statusCode).json({
      status: isHealthy ? 'UP' : 'DEGRADED',
      database: {
        status: dbStatus,
        latencyMs: dbLatencyMs,
      },
      platform: 'JANASATHI',
      version: '1.0.0',
      region: `${config.regional.defaultDistrict}, ${config.regional.defaultState}`,
      environment: config.nodeEnv,
      timestamp: new Date().toISOString(),
    });
  });

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/services', servicesRoutes);
  app.use('/api/schemes', schemesRoutes);
  app.use('/api/complaints', complaintsRoutes);
  app.use('/api/community', communityRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/notifications', notificationsRoutes);
  app.use('/api/upload', uploadRoutes);

  // 404 handler
  app.use((req: Request, res: Response) => {
    res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
  });

  // Central Error Handler
  app.use(errorHandler);

  return app;
};

export default createApp;
