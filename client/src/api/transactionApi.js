import axiosInstance from './axiosInstance';

export const getCategoriesApi = async () => {
  const response = await axiosInstance.get('/transactions/categories');
  return response.data;
};

export const getTransactionsApi = async (params = {}) => {
  // Remove empty filter keys so query strings stay clean
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, value]) => value !== '' && value !== null && value !== undefined)
  );
  const response = await axiosInstance.get('/transactions', { params: cleanParams });
  return response.data;
};

export const createTransactionApi = async (txData) => {
  const response = await axiosInstance.post('/transactions', txData);
  return response.data;
};

export const updateTransactionApi = async (id, txData) => {
  const response = await axiosInstance.put(`/transactions/${id}`, txData);
  return response.data;
};

export const deleteTransactionApi = async (id) => {
  const response = await axiosInstance.delete(`/transactions/${id}`);
  return response.data;
};