import apiClient from './api';
import { MOCK_STATS, MOCK_HOURLY_TRENDS, MOCK_PUNCTUALITY_BREAKDOWN, MOCK_TRAINS, CORRIDOR_STATIONS, MOCK_ANALYTICS, MOCK_DATASETS } from '../utils/mockData';

export const getDashboardStats = async () => {
  try {
    const response = await apiClient.get('/dashboard/stats');
    return response.data;
  } catch (error) {
    // Return structured fallback if backend is booting
    return {
      stats: MOCK_STATS,
      stations: CORRIDOR_STATIONS,
      hourlyTrends: MOCK_HOURLY_TRENDS,
      punctualityBreakdown: MOCK_PUNCTUALITY_BREAKDOWN,
      recentTrains: MOCK_TRAINS.slice(0, 6),
    };
  }
};

export const getAnalyticsData = async () => {
  try {
    const response = await apiClient.get('/analytics');
    return response.data;
  } catch (error) {
    return MOCK_ANALYTICS;
  }
};

export const getDatasets = async () => {
  try {
    const response = await apiClient.get('/datasets');
    return response.data;
  } catch (error) {
    return MOCK_DATASETS;
  }
};
