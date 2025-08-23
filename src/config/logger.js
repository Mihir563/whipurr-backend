const levels = ['error','warn','info','debug'];

function ts() {
  return new Date().toISOString();
}

const logger = {
  error: (...args) => console.error(`[${ts()}] [error]`, ...args),
  warn: (...args) => console.warn(`[${ts()}] [warn]`, ...args),
  info: (...args) => console.log(`[${ts()}] [info]`, ...args),
  debug: (...args) => console.debug(`[${ts()}] [debug]`, ...args),
  levels,
};

module.exports = logger;
