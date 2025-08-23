const logger = require('../config/logger');

let handle = null;

function start() {
  if (handle) return;
  handle = setInterval(() => {
    logger.debug('notificationJob tick');
  }, 60 * 60 * 1000); // hourly
}

function stop() {
  if (!handle) return;
  clearInterval(handle);
  handle = null;
}

module.exports = { start, stop };
