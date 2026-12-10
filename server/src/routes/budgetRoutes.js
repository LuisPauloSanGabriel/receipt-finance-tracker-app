const express = require('express');
const router = express.Router();
const {
  upsertBudget,
  getBudgets,
  getBudgetById,
  deleteBudget,
} = require('../controllers/budgetController');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId, validateBudgetPayload } = require('../middleware/validateMiddleware');

router.use(protect);

router.route('/').post(validateBudgetPayload, upsertBudget).get(getBudgets);

router
  .route('/:id')
  .all(validateObjectId('id'))
  .get(getBudgetById)
  .delete(deleteBudget);

module.exports = router;