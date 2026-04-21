import api from './axios';

export const getNearby = (params) => api.get('/facilities/nearby', { params });
export const getOne = (id) => api.get(`/facilities/${id}`);
export const refresh = (data) => api.post('/facilities/refresh', data);

export const getNearbyFacilities = (params) => api.get('/facilities/nearby', { params }).then((r) => r);
export const getFacility = (id) => api.get(`/facilities/${id}`).then((r) => r);
export const searchFacilities = (query) => api.get('/facilities/search', { params: { q: query } }).then((r) => r);
