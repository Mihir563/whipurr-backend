const app = require('./app');
const env = require('./config/env');
const { connectDB } = require('./config/database');
const logger = require('./config/logger');

async function start() {
  try {
    await connectDB();
    const port = env.PORT;
    app.listen(port, () => logger.info(`Server running on ${port}`));
  } catch (err) {
    logger.error('Failed to start server', err);
    process.exit(1);
  }
}

start();
