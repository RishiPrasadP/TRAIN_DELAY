import axios from 'axios';

// Unified API Base URL pointing to FastAPI /api/v1
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request Interceptor: Attach JWT bearer token if present in localStorage
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('railpulse_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Centralized error and 401 Unauthorized handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('railpulse_token');
      localStorage.removeItem('railpulse_user');
    }
    return Promise.reject(error);
  }
);

// Unified exports from domain services for backward compatibility
export { login, register, getCurrentUser, logout, getToken, isAuthenticated } from './authService';
export { getDashboardStats, getAnalyticsData, getDatasets, getIntegrationsStatus } from './dashboardService';
export { getLiveTrains, getTrainDetails, searchRoutes } from './trainService';
export { getStations } from './stationService';
export { predictDelay, getPredictionHistory, getPredictionById, getMLHealth, getMLModels } from './predictionService';
export { getAlerts, acknowledgeAlert, broadcastAdvisory, createAlertSubscription, getUserSubscriptions, deleteAlertSubscription } from './alertService';
export { getNotifications } from './notificationService';

export default apiClient;
