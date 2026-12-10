const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { notFoundHandler, globalErrorHandler } = require('./middleware/errorMiddleware');
const { authLimiter, apiLimiter } = require('./middleware/rateLimiter');
const { sanitizeInputs } = require('./middleware/sanitizeMiddleware');
const { successResponse } = require('./utils/apiResponse');

// Route imports
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const accountRoutes = require('./routes/accountRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const budgetRoutes = require('./routes/budgetRoutes');
const goalRoutes = require('./routes/goalRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();

// Security HTTP Headers
app.use(helmet());

// CORS Configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
    exposedHeaders: ['X-Cache'],
  })
);

// Body Parsers with Payload Size Limits & NoSQL Operator Sanitization
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(sanitizeInputs);

// Apply General API Rate Limiter
app.use('/api', apiLimiter);

// Health Check Route
app.get('/api/health', (req, res) => {
  return successResponse(res, 200, 'Finance Tracker API is healthy and operational', {
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Mount API Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Catch-All Not Found and Central Error Handler
app.use(notFoundHandler);
app.use(globalErrorHandler);

module.exports = app;