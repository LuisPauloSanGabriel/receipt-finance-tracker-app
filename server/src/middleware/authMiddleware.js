const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { errorResponse } = require('../utils/apiResponse');

const protect = async (req, res, next) => {
  let token;

  // Check if Authorization header exists and starts with 'Bearer'
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return errorResponse(res, 401, 'Not authorized to access this route. No token provided.');
  }

  try {
    // Verify token signature and expiration
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch user associated with token (password is excluded by schema default)
    const user = await User.findById(decoded.id);

    if (!user) {
      return errorResponse(res, 401, 'User belonging to this token no longer exists.');
    }

    // Attach user to request object for downstream controllers
    req.user = user;
    next();
  } catch (error) {
    return errorResponse(res, 401, 'Not authorized. Invalid or expired token.');
  }
};

module.exports = {
  protect,
};