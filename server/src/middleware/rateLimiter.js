const rateLimit = require('express-rate-limit');
const { RedisStore } = require('rate-limit-redis');
const { redisClient, connectRedis } = require('../config/redis');

/**
 * Helper to create a RedisStore instance that safely waits for Redis connection
 */
const createRedisStore = (prefix) => {
  return new RedisStore({
    sendCommand: async (...args) => {
      if (!redisClient.isOpen) {
        await connectRedis();
      }
      return redisClient.sendCommand(args);
    },
    prefix: `rl:${prefix}:`,
  });
};

/**
 * Strict Rate Limiter for Authentication Endpoints (Login, Register, Reset Password)
 * Allows 10 requests per 15-minute window per IP
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  store: createRedisStore('auth'),
  message: {
    success: false,
    message: 'Too many authentication attempts from this IP. Please try again after 15 minutes.',
  },
});

/**
 * General API Rate Limiter
 * Allows 120 requests per 1-minute window per IP
 */
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  store: createRedisStore('api'),
  message: {
    success: false,
    message: 'Too many requests. Please slow down and try again shortly.',
  },
});

module.exports = {
  authLimiter,
  apiLimiter,
};