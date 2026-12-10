const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  resetPasswordDirect,
} = require('../controllers/authController');
const { validateRegister, validateLogin } = require('../middleware/validateMiddleware');

router.post('/register', validateRegister, registerUser);
router.post('/login', validateLogin, loginUser);
router.post('/reset-password', resetPasswordDirect);

module.exports = router;