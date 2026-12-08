const rateLimit = require('express-rate-limit');

const message = { success: false, message: 'Too many requests. Please try again later.' };

function limitFromEnv(name, fallback) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: limitFromEnv('RATE_LIMIT_GLOBAL_MAX', 600),
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: limitFromEnv('RATE_LIMIT_AUTH_MAX', 30),
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message,
});

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: limitFromEnv('RATE_LIMIT_WRITE_MAX', 120),
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message,
});

module.exports = { globalLimiter, authLimiter, writeLimiter };
