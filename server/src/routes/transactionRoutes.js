const express = require('express');
const router = express.Router();
const {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getCategories,
} = require('../controllers/transactionController');
const { protect } = require('../middleware/authMiddleware');
const { cacheResponse } = require('../middleware/cacheMiddleware');
const {
  validateObjectId,
  validateTransactionPayload,
} = require('../middleware/validateMiddleware');

router.use(protect);

router.get('/categories', getCategories);

router
  .route('/')
  .post(validateTransactionPayload, createTransaction)
  .get(
    cacheResponse(
      (req) => `ft:transactions:${req.user._id}:${JSON.stringify(req.query)}`,
      600
    ),
    getTransactions
  );

router
  .route('/:id')
  .all(validateObjectId('id'))
  .get(getTransactionById)
  .put(validateTransactionPayload, updateTransaction)
  .delete(deleteTransaction);

module.exports = router;