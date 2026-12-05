import apiClient from './api';

const resolveTypeCode = (trainType = '') => {
  if (trainType.includes('Vande')) return 'VB';
  if (trainType.includes('Shatabdi')) return 'STB';
  if (trainType.includes('Superfast')) return 'SF';
  if (trainType.includes('EMU')) return 'EMU';
  return 'EXP';
};

export const getLiveTrains = async (filters = {}) => {
  const params = {};
  if (filters.search) params.search = filters.search;
  if (filters.station && filters.station !== 'All') params.station = filters.station;
  if (filters.status && filters.status !== 'All') params.status = filters.status;
  if (filters.type && filters.type !== 'All') params.type = filters.type;

  const response = await apiClient.get('/trains', { params });
  if (Array.isArray(response.data)) {
    return response.data.map(t => {
      const origCode = t.origin_station?.code || 'MAS';
      const origName = t.origin_station?.name || 'Origin Station';
      const destCode = t.destination_station?.code || 'MDU';
      const destName = t.destination_station?.name || 'Destination Station';

      const delayMins = Number(t.latest_delay_minutes ?? 0);
      const tStatus = t.latest_status || 'On-Time';

      return {
        id: String(t.id),
        number: t.train_number,
        name: t.name,
        type: t.train_type || 'Superfast Express',
        typeCode: resolveTypeCode(t.train_type || ''),
        priority: t.priority || 'STANDARD',
        origin: { code: origCode, name: origName },
        destination: {
          code: destCode,
          name: destName,
          schedArr: 'Timetable',
          predArr: delayMins > 0 ? `+${Math.round(delayMins)}m var` : 'On Schedule'
        },
        currentLocation: {
          station: `${origName} (${origCode})`,
          block: t.route_name || 'Mainline Corridor',
        },
        scheduledDeparture: 'Scheduled',
        actualDeparture: 'N/A',
        delayMinutes: delayMins,
        delayVariance: delayMins > 0 ? `+${Math.round(delayMins)} min` : '0 min',
        status: tStatus,
        platform: '1',
        speed: 0,
        maxMps: t.max_mps || 110,
        distance: t.distance_km || 0,
        currentSection: `${origCode} – ${destCode} Section`,
        coaches: t.coaches_info || '16 Coaches (LHB)',
        loco: t.loco_info || 'WAP-7',
        route: t.route_name || 'Mainline'
      };
    });
  }
  return response.data;
};

export const getTrainDetails = async (trainNumberOrId) => {
  const response = await apiClient.get(`/trains/${trainNumberOrId}`);
  const data = response.data;
  if (data && data.train_number) {
    const mappedStops = (data.stops || []).map((s, idx) => ({
      id: s.id || `stop-${idx}`,
      sequence: s.stop_sequence || idx + 1,
      code: s.station_code || s.code,
      name: s.station_name || s.name,
      arr: s.scheduled_arrival || s.scheduledArrival,
      dep: s.scheduled_departure || s.scheduledDeparture,
      scheduledArrival: s.scheduled_arrival || s.scheduledArrival,
      scheduledDeparture: s.scheduled_departure || s.scheduledDeparture,
      actualArrival: s.actual_departure || s.scheduled_arrival,
      actualDeparture: s.actual_departure || s.scheduled_departure,
      actualDep: s.actual_departure || s.scheduled_departure,
      pf: s.platform_number || s.platform || '1',
      platform: s.platform_number || s.platform || '1',
      delay: s.delay_minutes !== undefined ? s.delay_minutes : (s.delay || 0),
      status: s.status || 'Upcoming',
      distanceKm: s.distance_from_source_km || (idx * 35),
      duration: s.stop_duration_minutes ? `${s.stop_duration_minutes}m` : '2m',
      dwellTime: s.stop_duration_minutes ? `${s.stop_duration_minutes} min` : '2 min'
    }));

    const delayMinutes = data.delay_minutes || 0;
    const origCode = data.origin_station?.code || 'MS';
    const origName = data.origin_station?.name || 'Origin Station';
    const destCode = data.destination_station?.code || 'MDU';
    const destName = data.destination_station?.name || 'Destination Station';
    const lastStop = mappedStops[mappedStops.length - 1];

    return {
      id: String(data.id),
      number: data.train_number,
      name: data.name,
      type: data.train_type || 'Superfast Express',
      typeCode: resolveTypeCode(data.train_type || ''),
      priority: data.priority || 'STANDARD',
      origin: { code: origCode, name: origName },
      destination: {
        code: destCode,
        name: destName,
        schedArr: lastStop?.scheduledArrival || '--:--',
        predArr: lastStop?.actualArrival || '--:--'
      },
      distance: data.distance_km || 0,
      scheduledDeparture: mappedStops[0]?.scheduledDeparture || '--:--',
      actualDeparture: mappedStops[0]?.actualDeparture || '--:--',
      delayMinutes,
      delayVariance: data.delay_variance || (delayMinutes > 0 ? `+${Math.round(delayMinutes)} min` : '0 min'),
      status: data.status || 'On-Time',
      fleetHealth: `${Math.max(50, Math.round(100 - delayMinutes)).toFixed(1)}%`,
      recoveryPrediction: delayMinutes > 0 ? 'Run AI Simulation' : 'Nominal Timetable',
      platform: mappedStops[0]?.platform || '1',
      speed: data.speed || 0,
      maxMps: data.max_mps || 110,
      currentLocation: {
        station: data.current_location?.station || `${origName} (${origCode})`,
        block: data.current_location?.block || data.route_name || 'Mainline',
        statusNote: data.current_location?.statusNote || 'Schedule telemetry from PostgreSQL'
      },
      currentSection: data.current_location?.station || origName,
      blockSection: data.current_location?.block || data.route_name,
      statusNote: data.current_location?.statusNote || 'Schedule telemetry',
      coaches: data.coaches_info || '16 Coaches (LHB)',
      loco: data.loco_info || 'WAP-7 RPM',
      route: data.route_name || 'Mainline',
      stops: mappedStops,
      bottlenecks: data.bottlenecks || [],
      shapFactors: data.shap_factors || []
    };
  }
  return data;
};

export const searchRoutes = async (origin, destination) => {
  const response = await apiClient.get('/routes/search', { params: { origin, destination } });
  return response.data;
};
