require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 5000,
  DATABASE_URL: process.env.DATABASE_URL || 'postgresql://taskflow_user:taskflow_password@localhost:5432/taskflow',
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || 'supersecret_access',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'supersecret_refresh',
  JWT_ACCESS_EXPIRY: process.env.JWT_ACCESS_EXPIRY || '15m',
  JWT_REFRESH_EXPIRY: process.env.JWT_REFRESH_EXPIRY || '7d',
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000'
};
