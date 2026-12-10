const User = require('../models/User');
const { deleteCache } = require('../services/cacheService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * @desc    Get current logged-in user's profile
 * @route   GET /api/users/profile
 * @access  Private
 */
const getUserProfile = async (req, res, next) => {
  try {
    return successResponse(res, 200, 'User profile retrieved', {
      id: req.user._id,
      firstName: req.user.firstName,
      lastName: req.user.lastName,
      email: req.user.email,
      mobileNumber: req.user.mobileNumber,
      profilePicture: req.user.profilePicture,
      baseCurrency: req.user.baseCurrency,
      createdAt: req.user.createdAt,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user profile details
 * @route   PUT /api/users/profile
 * @access  Private
 */
const updateUserProfile = async (req, res, next) => {
  try {
    const { firstName, lastName, mobileNumber, profilePicture, baseCurrency } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return errorResponse(res, 404, 'User not found.');
    }

    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (mobileNumber !== undefined) user.mobileNumber = mobileNumber;
    if (profilePicture !== undefined) user.profilePicture = profilePicture;
    if (baseCurrency !== undefined) user.baseCurrency = baseCurrency;

    const updatedUser = await user.save();

    // Invalidate cached profile & dashboard summary
    await Promise.all([
      deleteCache(`ft:profile:${req.user._id}`),
      deleteCache(`ft:dashboard:${req.user._id}`),
    ]);

    return successResponse(res, 200, 'Profile updated successfully', {
      id: updatedUser._id,
      firstName: updatedUser.firstName,
      lastName: updatedUser.lastName,
      email: updatedUser.email,
      mobileNumber: updatedUser.mobileNumber,
      profilePicture: updatedUser.profilePicture,
      baseCurrency: updatedUser.baseCurrency,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile,
};