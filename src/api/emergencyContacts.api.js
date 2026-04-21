import api from './axios';

export const getAll = () => api.get('/emergency-contacts');
export const create = (data) => api.post('/emergency-contacts', data);
export const update = (id, data) => api.put(`/emergency-contacts/${id}`, data);
export const remove = (id) => api.delete(`/emergency-contacts/${id}`);
export const setPrimary = (id) => api.patch(`/emergency-contacts/${id}/primary`);
