import apiClient from './api';

export const getMLHealth = async () => {
  const res = await apiClient.get('/ml/health');
  return res.data;
};

export const getMLModels = async () => {
  const res = await apiClient.get('/ml/models');
  return res.data;
};

export const predictDelay = async (payload) => {
  const reqData = {
    train_number: payload.trainNumber || '12637',
    station_code: payload.stationCode || 'TBM',
    scheduled_arrival: payload.scheduledArrival || '21:40',
    station_sequence: Number(payload.stationSequence || 2),
    previous_station_delay_minutes: Number(payload.currentDelay ?? payload.priorDelay ?? 0),
    temperature_c: Number(payload.temperature ?? 28.0),
    precipitation_mm: payload.weather === 'Heavy Rain' ? 14.5 : (payload.weather === 'Light Rain' ? 3.5 : 0.0),
    relative_humidity: payload.weather?.includes('Rain') ? 85.0 : 65.0,
    wind_speed_kmh: Number(payload.windSpeed ?? 12.0),
    signal_hold: Boolean(payload.signalHold)
  };

  const response = await apiClient.post('/ml/predict/both', reqData);
  const data = response.data;

  return {
    success: true,
    isLiveBackend: true,
    data: {
      trainNumber: data.train_number,
      trainName: payload.trainName || 'Express Service',
      stationCode: data.station_code,
      modelUsed: data.model_version,
      predictedDelayMinutes: data.predicted_delay_minutes,
      delayVariance: data.predicted_delay_minutes > 0 ? `+${Math.round(data.predicted_delay_minutes)} min` : '0 min',
      confidenceScore: data.confidence_score,
      delayProbability: data.delay_probability,
      classification: data.status_label,
      probabilityDistribution: {
        onTime: Math.round((1 - data.delay_probability) * 100),
        moderate: Math.round(data.delay_probability * 65),
        severe: Math.round(data.delay_probability * 35)
      },
      featureContributions: data.feature_contributions,
      recommendedDispatchAction: data.recommended_dispatch_action,
      dataAvailability: data.data_availability,
      estimatedTimestamp: 'XGBoost ML • ' + new Date(data.prediction_timestamp).toLocaleTimeString()
    }
  };
};

export const getPredictionHistory = async (skip = 0, limit = 50) => {
  try {
    const res = await apiClient.get('/predictions/history', { params: { skip, limit } });
    return res.data;
  } catch (err) {
    return [];
  }
};

export const getPredictionById = async (id) => {
  const res = await apiClient.get(`/predictions/${id}`);
  return res.data;
};
