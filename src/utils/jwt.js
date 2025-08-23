const jwt = require('jsonwebtoken');
const env = require('../config/env');

function sign(payload, opts = { expiresIn: '24h' }) {
  return jwt.sign(payload, env.JWT_SECRET, opts);
}

function verify(token) {
  return jwt.verify(token, env.JWT_SECRET);
}

module.exports = { sign, verify };
