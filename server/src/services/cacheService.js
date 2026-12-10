const { redisClient } = require('../config/redis');

/**
 * Retrieves and parses a JSON value from Redis
 * @param {string} key
 * @returns {Promise<any|null>}
 */
const getCache = async (key) => {
  if (!redisClient.isOpen) return null;
  try {
    const cachedData = await redisClient.get(key);
    return cachedData ? JSON.parse(cachedData) : null;
  } catch (error) {
    console.error(`[Redis Cache] GET error for key "${key}":`, error.message);
    return null;
  }
};

/**
 * Serializes and stores a value in Redis with a TTL (in seconds)
 * @param {string} key
 * @param {any} value
 * @param {number} ttlSeconds - Default 900s (15 minutes)
 */
const setCache = async (key, value, ttlSeconds = 900) => {
  if (!redisClient.isOpen) return;
  try {
    await redisClient.setEx(key, ttlSeconds, JSON.stringify(value));
  } catch (error) {
    console.error(`[Redis Cache] SET error for key "${key}":`, error.message);
  }
};

/**
 * Deletes a specific key from Redis
 * @param {string} key
 */
const deleteCache = async (key) => {
  if (!redisClient.isOpen) return;
  try {
    await redisClient.del(key);
  } catch (error) {
    console.error(`[Redis Cache] DEL error for key "${key}":`, error.message);
  }
};

/**
 * Deletes all keys matching a pattern using non-blocking SCAN
 * @param {string} pattern - e.g. "ft:transactions:6730abc*"
 */
const deleteCacheByPattern = async (pattern) => {
  if (!redisClient.isOpen) return;
  try {
    const keysToDelete = [];
    for await (const key of redisClient.scanIterator({ MATCH: pattern, COUNT: 100 })) {
      keysToDelete.push(key);
    }
    if (keysToDelete.length > 0) {
      await redisClient.del(keysToDelete);
    }
  } catch (error) {
    console.error(`[Redis Cache] Pattern DEL error for "${pattern}":`, error.message);
  }
};

/**
 * Invalidates all financial summary & transaction list caches for a specific user
 * @param {string} userId
 */
const invalidateUserFinancialCache = async (userId) => {
  const idStr = String(userId);
  await Promise.all([
    deleteCache(`ft:dashboard:${idStr}`),
    deleteCacheByPattern(`ft:transactions:${idStr}:*`),
  ]);
};

module.exports = {
  getCache,
  setCache,
  deleteCache,
  deleteCacheByPattern,
  invalidateUserFinancialCache,
};