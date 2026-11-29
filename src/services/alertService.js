import apiClient from './api';
import { MOCK_ALERTS } from '../utils/mockData';

export const getAlerts = async () => {
  try {
    const response = await apiClient.get('/alerts');
    return response.data;
  } catch (error) {
    return MOCK_ALERTS;
  }
};

export const acknowledgeAlert = async (alertId) => {
  try {
    const response = await apiClient.post(`/alerts/${alertId}/acknowledge`);
    return response.data;
  } catch (error) {
    return { success: true, alertId, status: 'ACKNOWLEDGED' };
  }
};

export const broadcastAdvisory = async (advisory) => {
  try {
    const response = await apiClient.post('/alerts/broadcast', advisory);
    return response.data;
  } catch (error) {
    return {
      success: true,
      broadcastId: 'BC-' + Date.now(),
      sentTime: 'Just now',
      deliveredCount: 4280,
      channels: ['Station Displays', 'SMS Gateway', 'Passenger App']
    };
  }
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
