/**
 * Returns a middleware that validates req.query parameters.
 * rules: { paramName: { type, min, max, allowed } }
 */
function validateQuery(rules) {
  return (req, res, next) => {
    const errors = [];

    for (const [param, rule] of Object.entries(rules)) {
      const raw = req.query[param];
      if (raw === undefined) continue;

      if (rule.type === 'integer') {
        const val = Number(raw);
        if (!Number.isInteger(val)) {
          errors.push(`${param} must be an integer`);
          continue;
        }
        if (rule.min !== undefined && val < rule.min) {
          errors.push(`${param} must be >= ${rule.min}`);
        }
        if (rule.max !== undefined && val > rule.max) {
          errors.push(`${param} must be <= ${rule.max}`);
        }
      }

      if (rule.allowed && !rule.allowed.includes(raw)) {
        errors.push(`${param} must be one of: ${rule.allowed.join(', ')}`);
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join('; ') });
    }

    next();
  };
}

module.exports = { validateQuery };
