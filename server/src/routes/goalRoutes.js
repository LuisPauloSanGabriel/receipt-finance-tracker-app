const express = require('express');
const router = express.Router();
const {
  createGoal,
  getGoals,
  getGoalById,
  updateGoal,
  contributeToGoal,
  deleteGoal,
} = require('../controllers/goalController');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId, validateGoalPayload } = require('../middleware/validateMiddleware');

router.use(protect);

router.route('/').post(validateGoalPayload, createGoal).get(getGoals);

router
  .route('/:id')
  .all(validateObjectId('id'))
  .get(getGoalById)
  .put(validateGoalPayload, updateGoal)
  .delete(deleteGoal);

router.patch('/:id/contribute', validateObjectId('id'), contributeToGoal);

module.exports = router;