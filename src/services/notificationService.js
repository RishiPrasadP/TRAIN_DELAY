import apiClient from './api';

export const getNotifications = async () => {
  const res = await apiClient.get('/alerts/notifications');
  return res.data;
};
