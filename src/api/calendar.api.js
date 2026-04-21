import api from './axios';

export const getAll = (params) => api.get('/calendar', { params }).then((r) => r);
export const getUpcoming = () => api.get('/calendar/upcoming').then((r) => r);
export const create = (data) => api.post('/calendar', data).then((r) => r);
export const update = (id, data) => api.put(`/calendar/${id}`, data).then((r) => r);
export const remove = (id) => api.delete(`/calendar/${id}`).then((r) => r);
