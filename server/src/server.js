const dotenv = require('dotenv');

// Load environment variables before any other module imports
dotenv.config();

const app = require('./app');
const connectDB = require('./config/db');
const { connectRedis, redisClient } = require('./config/redis');

const PORT = process.env.PORT || 5000;

// Bootstrap server dependencies
const startServer = async () => {
  // Connect databases
  await connectDB();
  await connectRedis();

  const server = app.listen(PORT, () => {
    console.log(
      `[Server] Running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
    );
  });

  // Graceful shutdown listeners
  const shutdown = async (signal) => {
    console.log(`\n[Process] Received ${signal}. Gracefully shutting down...`);
    
    server.close(async () => {
      console.log('[Server] HTTP listener closed.');
      if (redisClient.isOpen) {
        await redisClient.quit();
        console.log('[Redis] Client connection closed.');
      }
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

startServer();