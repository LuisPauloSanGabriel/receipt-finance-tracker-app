const { createClient } = require('redis');

const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
});

redisClient.on('connect', () => {
  console.log('[Redis] Client connected to server.');
});

redisClient.on('ready', () => {
  console.log('[Redis] Client ready to receive commands.');
});

redisClient.on('error', (err) => {
  console.error('[Redis] Client Error:', err.message);
});

redisClient.on('end', () => {
  console.warn('[Redis] Connection terminated.');
});

let connectionPromise = null;

const connectRedis = async () => {
  if (redisClient.isOpen) return;

  if (!connectionPromise) {
    connectionPromise = redisClient
      .connect()
      .catch((error) => {
        console.error('[Redis] Unable to establish connection:', error.message);
      })
      .finally(() => {
        connectionPromise = null;
      });
  }

  await connectionPromise;
};

module.exports = {
  redisClient,
  connectRedis,
};