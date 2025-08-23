const path = require('path');
const dotenv = require('dotenv');

// Load .env from project root (backend/.env)
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: process.env.PORT || 2000,
  MONGO_URI: process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/whispurr',
  JWT_SECRET: process.env.JWT_SECRET || 'change_me_in_env',
};

module.exports = env;
