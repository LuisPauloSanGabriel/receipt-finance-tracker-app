import axiosInstance from './axiosInstance';

export const getDashboardSummaryApi = async () => {
  const response = await axiosInstance.get('/dashboard/summary');
  return {
    ...response.data,
    cacheStatus: response.headers['x-cache'] || 'MISS',
  };
};