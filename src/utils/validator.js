function required(body, fields = []) {
  const missing = fields.filter((f) => !body || typeof body[f] === 'undefined' || body[f] === null || body[f] === '');
  return { ok: missing.length === 0, missing };
}

module.exports = { required };
