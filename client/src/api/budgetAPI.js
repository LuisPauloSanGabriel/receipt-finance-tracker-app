import axiosInstance from './axiosInstance';

export const getBudgetsApi = async (month, year) => {
  const response = await axiosInstance.get('/budgets', {
    params: { month, year },
  });
  return response.data;
};
 
export const upsertBudgetApi = async (budgetData) => {
  const response = await axiosInstance.post('/budgets', budgetData);
  return response.data;
};

export const deleteBudgetApi = async (id) => {
  const response = await axiosInstance.delete(`/budgets/${id}`);
  return response.data;
};