import api from './axios';

export const getAll = (params) => api.get('/medications', { params });
export const getOne = (id) => api.get(`/medications/${id}`);
export const create = (data) => api.post('/medications', data);
export const update = (id, data) => api.put(`/medications/${id}`, data);
export const remove = (id) => api.delete(`/medications/${id}`);
export const getAdherence = (id) => api.get(`/medications/${id}/adherence`);

export const getMedications = () => api.get('/medications').then((r) => r);
export const getMedication = (id) => api.get(`/medications/${id}`).then((r) => r);
export const createMedication = (data) => api.post('/medications', data).then((r) => r);
export const updateMedication = (id, data) => api.put(`/medications/${id}`, data).then((r) => r);
export const deleteMedication = (id) => api.delete(`/medications/${id}`).then((r) => r);
export const getAdherenceStats = () => api.get('/medications/adherence/stats').then((r) => r);
export const logAdherence = (medicationId, taken) => api.post(`/medications/${medicationId}/adherence`, { taken }).then((r) => r);
