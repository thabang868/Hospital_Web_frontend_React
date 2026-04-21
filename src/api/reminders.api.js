import api from './axios';

export const getReminders = () => api.get('/reminders').then((r) => r);
export const getTodayReminders = () => api.get('/reminders/today').then((r) => r);
export const createReminder = (data) => api.post('/reminders', data).then((r) => r);
export const updateReminder = (id, data) => api.put(`/reminders/${id}`, data).then((r) => r);
export const deleteReminder = (id) => api.delete(`/reminders/${id}`).then((r) => r);
export const markTaken = (id) => api.post(`/reminders/${id}/taken`).then((r) => r);
export const markSkipped = (id) => api.post(`/reminders/${id}/skip`).then((r) => r);
