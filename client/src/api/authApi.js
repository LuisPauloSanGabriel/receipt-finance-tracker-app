import axiosInstance from './axiosInstance';

export const registerUserApi = async (userData) => {
  const response = await axiosInstance.post('/auth/register', userData);
  return response.data;
};

export const loginUserApi = async (credentials) => {
  const response = await axiosInstance.post('/auth/login', credentials);
  return response.data;
};

export const resetPasswordApi = async (payload) => {
  const response = await axiosInstance.post('/auth/reset-password', payload);
  return response.data;
};

export const getUserProfileApi = async () => {
  const response = await axiosInstance.get('/users/profile');
  return response.data;
};

export const updateUserProfileApi = async (profileData) => {
  const response = await axiosInstance.put('/users/profile', profileData);
  return response.data;
};