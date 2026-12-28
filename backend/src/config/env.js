const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  dbPath:
    process.env.DB_PATH ||
    path.resolve(__dirname, '../../data/production_orders.sqlite'),
  jwtSecret:
    process.env.JWT_SECRET || 'sudu-ai-erp-dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  corsOrigin: process.env.CORS_ORIGIN || '*',
};

module.exports = env;
