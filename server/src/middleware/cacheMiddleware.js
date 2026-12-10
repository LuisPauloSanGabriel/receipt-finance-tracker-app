const { getCache, setCache } = require('../services/cacheService');

/**
 * Middleware factory for caching authenticated GET responses
 * @param {function} keyGenerator - Receives (req) and returns a unique Redis key string
 * @param {number} ttlSeconds - Cache lifetime in seconds
 */
const cacheResponse = (keyGenerator, ttlSeconds = 900) => {
  return async (req, res, next) => {
    const cacheKey = keyGenerator(req);

    const cachedPayload = await getCache(cacheKey);
    if (cachedPayload) {
      res.setHeader('X-Cache', 'HIT');
      return res.status(200).json(cachedPayload);
    }

    res.setHeader('X-Cache', 'MISS');

    // Intercept res.json so we capture the controller's response body
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode >= 200 && res.statusCode < 300 && body && body.success) {
        setCache(cacheKey, body, ttlSeconds);
      }
      return originalJson(body);
    };

    next();
  };
};

module.exports = {
  cacheResponse,
};