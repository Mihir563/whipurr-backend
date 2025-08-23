const bcrypt = require('bcryptjs');

function hash(plain) {
  return bcrypt.hash(plain, 10);
}

function compare(plain, hashed) {
  return bcrypt.compare(plain, hashed);
}

module.exports = { hash, compare };
