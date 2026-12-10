import axiosInstance from './axiosInstance';

export const getAccountsApi = async () => {
  const response = await axiosInstance.get('/accounts');
  return response.data;
};

export const createAccountApi = async (accountData) => {
  const response = await axiosInstance.post('/accounts', accountData);
  return response.data;
};

export const updateAccountApi = async (id, accountData) => {
  const response = await axiosInstance.put(`/accounts/${id}`, accountData);
  return response.data;
};

export const deleteAccountApi = async (id) => {
  const response = await axiosInstance.delete(`/accounts/${id}`);
  return response.data;
};