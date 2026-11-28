import dotenv from 'dotenv';
dotenv.config();

const defaultOrigins = 'http://localhost:5173,http://localhost:5000,http://localhost:3000';
const configuredOrigins = process.env.ALLOWED_ORIGINS || process.env.CLIENT_URL || defaultOrigins;

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  allowedOrigins: configuredOrigins.split(',').map((o) => o.trim()),
  jwt: {
    secret: process.env.JWT_SECRET || 'janasathi_super_secure_jwt_secret_change_in_production_key_2025',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'janasathi_refresh_token_secret_production_key_2025',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },
  ai: {
    geminiApiKey: process.env.GEMINI_API_KEY || '',
  },
  upload: {
    dir: process.env.UPLOAD_DIR || './uploads',
  },
  regional: {
    defaultDistrict: process.env.DEFAULT_DISTRICT || 'Davanagere',
    defaultState: process.env.DEFAULT_STATE || 'Karnataka',
    defaultLatitude: parseFloat(process.env.DEFAULT_LATITUDE || '14.4644'),
    defaultLongitude: parseFloat(process.env.DEFAULT_LONGITUDE || '75.9218'),
  },
};
