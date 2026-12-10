const express = require('express');
const router = express.Router();
const {
  createAccount,
  getAccounts,
  getAccountById,
  updateAccount,
  deleteAccount,
} = require('../controllers/accountController');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId, validateAccountPayload } = require('../middleware/validateMiddleware');

router.use(protect);

router.route('/').post(validateAccountPayload, createAccount).get(getAccounts);

router
  .route('/:id')
  .all(validateObjectId('id'))
  .get(getAccountById)
  .put(validateAccountPayload, updateAccount)
  .delete(deleteAccount);

module.exports = router;