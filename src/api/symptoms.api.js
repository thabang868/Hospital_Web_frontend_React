import api from './axios';

export const checkSymptoms = (data) => api.post('/symptoms/check', data).then((r) => r);
export const getHistory = (params) => api.get('/symptoms/history', { params }).then((r) => r);
export const getOne = (id) => api.get(`/symptoms/${id}`).then((r) => r);

export const getSymptomHistory = (params) => api.get('/symptoms/history', { params }).then((r) => r);
export const getSymptomCheck = (id) => api.get(`/symptoms/${id}`).then((r) => r);
export const deleteSymptomCheck = (id) => api.delete(`/symptoms/${id}`).then((r) => r);
