import apiClient from './api';
import { CORRIDOR_STATIONS } from '../utils/mockData';

export const getStations = async (division = null, zone = null) => {
  try {
    const params = {};
    if (division) params.division = division;
    if (zone) params.zone = zone;
    const response = await apiClient.get('/stations', { params });
    return response.data;
  } catch (error) {
    return CORRIDOR_STATIONS;
  }
};
