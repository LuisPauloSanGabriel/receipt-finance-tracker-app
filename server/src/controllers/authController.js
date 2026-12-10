const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, mobileNumber, baseCurrency } = req.body;

    // Validate required fields
    if (!firstName || !email || !password) {
      return errorResponse(res, 400, 'Please provide firstName, email, and password.');
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return errorResponse(res, 400, 'An account with this email already exists.');
    }

    // Create user (password hashing is handled automatically by Mongoose pre-save hook)
    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
      mobileNumber,
      baseCurrency,
    });

    const token = generateToken(user._id);

    return successResponse(res, 201, 'User registered successfully', {
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        mobileNumber: user.mobileNumber,
        profilePicture: user.profilePicture,
        baseCurrency: user.baseCurrency,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 400, 'Please provide both email and password.');
    }

    // Explicitly select password since it is hidden by default in the schema
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      return errorResponse(res, 401, 'Invalid email or password.');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return errorResponse(res, 401, 'Invalid email or password.');
    }

    const token = generateToken(user._id);

    return successResponse(res, 200, 'Login successful', {
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        mobileNumber: user.mobileNumber,
        profilePicture: user.profilePicture,
        baseCurrency: user.baseCurrency,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Direct in-app password reset (no email verification required per project scope)
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
const resetPasswordDirect = async (req, res, next) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return errorResponse(res, 400, 'Please provide your email and a new password.');
    }

    if (newPassword.length < 6) {
      return errorResponse(res, 400, 'New password must be at least 6 characters long.');
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return errorResponse(res, 404, 'No account found with that email address.');
    }

    // Assign new password and call .save() so the Mongoose pre-save hook hashes it
    user.password = newPassword;
    await user.save();

    return successResponse(res, 200, 'Password has been reset successfully. You may now log in.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  resetPasswordDirect,
};