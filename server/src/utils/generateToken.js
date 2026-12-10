const jwt = require('jsonwebtoken');


/**
 * Generates a signed JWT containing the user ID.
 * @param {string} userId - MongoDB ObjectId string
 * @returns {string} Signed JWT
 */
 

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

module.exports = generateToken;