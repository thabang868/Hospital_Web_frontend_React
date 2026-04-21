import api from './axios';

export const getAll = (params) => api.get('/notifications', { params }).then((r) => r);
export const getUnreadCount = () => api.get('/notifications/unread-count').then((r) => r);
export const markRead = (id) => api.put(`/notifications/${id}/read`).then((r) => r);
export const markAllRead = () => api.put('/notifications/read-all').then((r) => r);
