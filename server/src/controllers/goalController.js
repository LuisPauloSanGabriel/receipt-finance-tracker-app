const Goal = require('../models/Goal');
const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * @desc    Create a new savings goal
 * @route   POST /api/goals
 * @access  Private
 */
const createGoal = async (req, res, next) => {
  try {
    const { title, targetAmount, currentAmount, targetDate } = req.body;

    if (!title || !targetAmount) {
      return errorResponse(res, 400, 'Goal title and targetAmount are required.');
    }

    const goal = await Goal.create({
      user: req.user._id,
      title,
      targetAmount: Number(targetAmount),
      currentAmount: currentAmount ? Number(currentAmount) : 0,
      targetDate: targetDate ? new Date(targetDate) : null,
    });

    return successResponse(res, 201, 'Savings goal created successfully', goal);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all savings goals for logged-in user
 * @route   GET /api/goals
 * @access  Private
 */
const getGoals = async (req, res, next) => {
  try {
    const goals = await Goal.find({ user: req.user._id }).sort({ createdAt: -1 });

    const formattedGoals = goals.map((goal) => {
      const progressPercentage = Math.min(
        100,
        Math.round((goal.currentAmount / goal.targetAmount) * 100)
      );

      return {
        ...goal.toObject(),
        progressPercentage,
      };
    });

    return successResponse(res, 200, 'Savings goals retrieved successfully', formattedGoals, {
      count: formattedGoals.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single savings goal by ID
 * @route   GET /api/goals/:id
 * @access  Private
 */
const getGoalById = async (req, res, next) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!goal) {
      return errorResponse(res, 404, 'Savings goal not found.');
    }

    const progressPercentage = Math.min(
      100,
      Math.round((goal.currentAmount / goal.targetAmount) * 100)
    );

    return successResponse(res, 200, 'Savings goal retrieved successfully', {
      ...goal.toObject(),
      progressPercentage,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update savings goal details
 * @route   PUT /api/goals/:id
 * @access  Private
 */
const updateGoal = async (req, res, next) => {
  try {
    const { title, targetAmount, currentAmount, targetDate } = req.body;

    const goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!goal) {
      return errorResponse(res, 404, 'Savings goal not found.');
    }

    if (title !== undefined) goal.title = title;
    if (targetAmount !== undefined) goal.targetAmount = Number(targetAmount);
    if (currentAmount !== undefined) goal.currentAmount = Number(currentAmount);
    if (targetDate !== undefined) {
      goal.targetDate = targetDate ? new Date(targetDate) : null;
    }

    const updatedGoal = await goal.save();

    return successResponse(res, 200, 'Savings goal updated successfully', updatedGoal);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add or withdraw funds toward a savings goal
 * @route   PATCH /api/goals/:id/contribute
 * @access  Private
 */
const contributeToGoal = async (req, res, next) => {
  try {
    const { amount } = req.body;

    if (amount === undefined || Number(amount) === 0) {
      return errorResponse(res, 400, 'Please provide a non-zero contribution amount.');
    }

    const goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!goal) {
      return errorResponse(res, 404, 'Savings goal not found.');
    }

    const updatedAmount = goal.currentAmount + Number(amount);
    if (updatedAmount < 0) {
      return errorResponse(res, 400, 'Saved amount cannot drop below zero.');
    }

    goal.currentAmount = updatedAmount;
    const savedGoal = await goal.save();

    return successResponse(res, 200, 'Goal progress updated successfully', savedGoal);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a savings goal
 * @route   DELETE /api/goals/:id
 * @access  Private
 */
const deleteGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!goal) {
      return errorResponse(res, 404, 'Savings goal not found.');
    }

    await goal.deleteOne();

    return successResponse(res, 200, 'Savings goal deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createGoal,
  getGoals,
  getGoalById,
  updateGoal,
  contributeToGoal,
  deleteGoal,
};