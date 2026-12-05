import apiClient from './api';

export const getAlerts = async (params = {}) => {
  const response = await apiClient.get('/alerts', { params });
  return response.data;
};

export const acknowledgeAlert = async (alertId) => {
  const response = await apiClient.post(`/alerts/${alertId}/acknowledge`);
  return response.data;
};

export const broadcastAdvisory = async (advisory) => {
  const response = await apiClient.post('/alerts/broadcast', advisory);
  return response.data;
};

export const createAlertSubscription = async (subData) => {
  const res = await apiClient.post('/alerts/subscriptions', subData);
  return res.data;
};

export const getUserSubscriptions = async () => {
  const res = await apiClient.get('/alerts/subscriptions');
  return res.data;
};

export const deleteAlertSubscription = async (id) => {
  const res = await apiClient.delete(`/alerts/subscriptions/${id}`);
  return res.data;
};
