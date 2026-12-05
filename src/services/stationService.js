import apiClient from './api';

export const getStations = async (division = null, zone = null) => {
  const params = {};
  if (division) params.division = division;
  if (zone) params.zone = zone;
  const response = await apiClient.get('/stations', { params });
  return response.data;
};
