const express = require('express');
const router = express.Router();
const { getDashboardSummary } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { cacheResponse } = require('../middleware/cacheMiddleware');

router.use(protect);

router.get(
  '/summary',
  cacheResponse((req) => `ft:dashboard:${req.user._id}`, 900),
  getDashboardSummary
);

module.exports = router;