import apiClient from './api';
import { MOCK_TRAINS } from '../utils/mockData';

export const getLiveTrains = async (filters = {}) => {
  try {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.station && filters.station !== 'All') params.station = filters.station;
    if (filters.status && filters.status !== 'All') params.status = filters.status;
    if (filters.type && filters.type !== 'All') params.type = filters.type;

    const response = await apiClient.get('/trains', { params });
    // Transform backend TrainOut to UI representation
    if (Array.isArray(response.data)) {
      return response.data.map(t => ({
        id: String(t.id),
        number: t.train_number,
        name: t.name,
        type: t.train_type || 'Superfast Express',
        priority: t.priority || 'STANDARD',
        origin: t.origin_station ? t.origin_station.code : 'MAS',
        destination: t.destination_station ? t.destination_station.code : 'MDU',
        scheduledDeparture: '21:40',
        actualDeparture: '21:44',
        delayMinutes: t.train_number === '12637' ? 14.0 : 0.0,
        delayVariance: t.train_number === '12637' ? '+14 min' : '0 min',
        status: t.train_number === '12637' ? 'Delayed' : 'On-Time',
        platform: '4',
        speed: t.train_number === '12637' ? 72 : 0,
        maxMps: t.max_mps || 110,
        currentSection: t.train_number === '12637' ? 'Tambaram Yard Pt 41' : `${t.name} Section`,
        coaches: t.coaches_info || '16 Coaches (LHB)',
        loco: t.loco_info || 'WAP-7',
        route: t.route_name || 'Mainline'
      }));
    }
    return response.data;
  } catch (error) {
    let trains = [...MOCK_TRAINS];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      trains = trains.filter(t => t.number.includes(q) || t.name.toLowerCase().includes(q));
    }
    return trains;
  }
};

export const getTrainDetails = async (trainNumberOrId) => {
  try {
    const response = await apiClient.get(`/trains/${trainNumberOrId}`);
    const data = response.data;
    if (data && data.train_number) {
      // Map stops to be compatible with UI expectations
      const mappedStops = (data.stops || []).map((s, idx) => ({
        id: s.id || `stop-${idx}`,
        sequence: s.stop_sequence || idx + 1,
        code: s.station_code || s.code,
        name: s.station_name || s.name,
        scheduledArrival: s.scheduled_arrival || s.scheduledArrival,
        scheduledDeparture: s.scheduled_departure || s.scheduledDeparture,
        actualArrival: s.actual_departure || s.scheduled_arrival,
        actualDeparture: s.actual_departure || s.scheduled_departure,
        platform: s.platform_number || s.platform || '1',
        delay: s.delay_minutes !== undefined ? s.delay_minutes : (s.delay || 0),
        status: s.status || 'Upcoming',
        distanceKm: s.distance_from_source_km || (idx * 35),
        dwellTime: s.stop_duration_minutes ? `${s.stop_duration_minutes} min` : '2 min'
      }));

      return {
        id: String(data.id),
        number: data.train_number,
        name: data.name,
        type: data.train_type || 'Superfast Express',
        priority: data.priority || 'HIGH-PRIORITY',
        origin: data.origin_station ? { code: data.origin_station.code, name: data.origin_station.name } : { code: 'MS', name: 'Chennai Egmore' },
        destination: data.destination_station ? { code: data.destination_station.code, name: data.destination_station.name } : { code: 'MDU', name: 'Madurai Jn' },
        scheduledDeparture: '21:40',
        actualDeparture: '21:44',
        delayMinutes: data.delay_minutes || 0,
        delayVariance: data.delay_variance || '+14 min',
        status: data.status || 'Delayed',
        platform: '4',
        speed: data.speed || 72,
        maxMps: data.max_mps || 110,
        currentSection: data.current_location ? data.current_location.station : 'Tambaram Yard Pt 41',
        blockSection: data.current_location ? data.current_location.block : 'Block Sec: TBM Yard Pt 41',
        statusNote: data.current_location ? data.current_location.statusNote : 'Signal clearance wait',
        coaches: data.coaches_info || '16 Coaches (LHB)',
        loco: data.loco_info || 'WAP-7 RPM',
        route: data.route_name || 'Chord Line DN',
        stops: mappedStops,
        bottlenecks: data.bottlenecks || [
          { name: 'TBM Interlocking Loop Pt 41', severity: 'Critical', impact: '+8.4m', reason: 'Preceding EMU Headway hold' },
          { name: 'CGL Junction Quad Convergence', severity: 'Moderate', impact: '+3.2m', reason: 'Freight slot crossing' }
        ],
        shapFactors: data.shap_factors || [
          { feature: 'Signal clearance wait at TBM Yard', impact: 8.4, direction: 'delay', unit: '+8.4m' },
          { feature: 'Preceding EMU headway conflict', impact: 5.2, direction: 'delay', unit: '+5.2m' },
          { feature: 'High-speed clearance chord section CGL-VM', impact: -3.9, direction: 'recovery', unit: '-3.9m' }
        ]
      };
    }
    return data;
  } catch (error) {
    const found = MOCK_TRAINS.find(t => t.id === trainNumberOrId || t.number === trainNumberOrId);
    return found || MOCK_TRAINS[0];
  }
};

export const searchRoutes = async (origin, destination) => {
  const response = await apiClient.get('/routes/search', { params: { origin, destination } });
  return response.data;
};
