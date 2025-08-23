const mongoose = require('mongoose');
const logger = require('./logger');
const env = require('./env');

async function connectDB() {
  const uri = env.MONGO_URI;
  if (!uri) {
    logger.error('MONGO_URI is not set');
    throw new Error('MONGO_URI is not set');
  }
  try {
    await mongoose.connect(uri);
    logger.info('Connected to MongoDB');
  } catch (err) {
    logger.error('Error connecting to MongoDB', err);
    throw err;
  }
}

module.exports = { connectDB };
