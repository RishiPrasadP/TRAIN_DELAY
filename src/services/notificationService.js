import apiClient from './api';

export const getNotifications = async () => {
  try {
    const res = await apiClient.get('/alerts/notifications');
    return res.data;
  } catch (error) {
    return [];
  }
};
