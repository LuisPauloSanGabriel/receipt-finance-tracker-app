const express = require('express');
const router = express.Router();
const { getUserProfile, updateUserProfile } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { cacheResponse } = require('../middleware/cacheMiddleware');

router
  .route('/profile')
  .get(
    protect,
    cacheResponse((req) => `ft:profile:${req.user._id}`, 3600),
    getUserProfile
  )
  .put(protect, updateUserProfile);

module.exports = router;