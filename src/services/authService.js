import apiClient from './api';

export const login = async (email, password) => {
  const response = await apiClient.post('/auth/login', { email, password });
  if (response.data && response.data.access_token) {
    localStorage.setItem('railpulse_token', response.data.access_token);
    localStorage.setItem('railpulse_user', JSON.stringify(response.data.user));
  }
  return response.data;
};

export const register = async (userData) => {
  const response = await apiClient.post('/auth/register', userData);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await apiClient.get('/auth/me');
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('railpulse_token');
  localStorage.removeItem('railpulse_user');
};

export const getToken = () => localStorage.getItem('railpulse_token');
export const isAuthenticated = () => Boolean(localStorage.getItem('railpulse_token'));
