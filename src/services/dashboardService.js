import apiClient from './api';

export const getDashboardStats = async () => {
  const response = await apiClient.get('/dashboard/stats');
  return response.data;
};

export const getAnalyticsData = async (timeframe = '7d') => {
  const response = await apiClient.get('/analytics', { params: { timeframe } });
  return response.data;
};

export const getDatasets = async () => {
  const response = await apiClient.get('/datasets');
  return response.data;
};

export const getIntegrationsStatus = async () => {
  const response = await apiClient.get('/integrations/status');
  return response.data;
};
