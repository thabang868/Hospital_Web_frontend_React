import api from './axios';

export const trigger = (data) => api.post('/emergency/trigger', data);
export const resolve = (id, notes) => api.post(`/emergency/${id}/resolve`, { notes });
export const cancel = (id) => api.post(`/emergency/${id}/cancel`);
export const getActive = () => api.get('/emergency/active');
export const getHistory = () => api.get('/emergency/history');

export const triggerEmergency = (data) => api.post('/emergency/trigger', data).then((r) => r);
export const cancelEmergency = (id) => api.post(`/emergency/${id}/cancel`).then((r) => r);
export const getActiveAlert = () => api.get('/emergency/active').then((r) => r);
export const getAlertHistory = () => api.get('/emergency/history').then((r) => r);
export const getEmergencyContacts = () => api.get('/emergency/contacts').then((r) => r);
export const createEmergencyContact = (data) => api.post('/emergency/contacts', data).then((r) => r);
export const updateEmergencyContact = (id, data) => api.put(`/emergency/contacts/${id}`, data).then((r) => r);
export const deleteEmergencyContact = (id) => api.delete(`/emergency/contacts/${id}`).then((r) => r);
