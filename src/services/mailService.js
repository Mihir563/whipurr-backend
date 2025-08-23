const logger = require('../config/logger');

async function sendMail({ to, subject, text, html }) {
  // Placeholder: wire to a real provider later
  logger.info('Sending mail (noop)', { to, subject });
  return true;
}

module.exports = { sendMail };
