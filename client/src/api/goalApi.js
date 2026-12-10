import axiosInstance from './axiosInstance';

export const getGoalsApi = async () => {
  const response = await axiosInstance.get('/goals');
  return response.data;
};

export const createGoalApi = async (goalData) => {
  const response = await axiosInstance.post('/goals', goalData);
  return response.data;
};

export const updateGoalApi = async (id, goalData) => {
  const response = await axiosInstance.put(`/goals/${id}`, goalData);
  return response.data;
};

export const contributeToGoalApi = async (id, amount) => {
  const response = await axiosInstance.patch(`/goals/${id}/contribute`, { amount });
  return response.data;
};

export const deleteGoalApi = async (id) => {
  const response = await axiosInstance.delete(`/goals/${id}`);
  return response.data;
};