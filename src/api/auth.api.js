import api from './axios';

export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
export const refreshToken = (token) => api.post('/auth/refresh-token', { refreshToken: token });
export const logout = () => api.post('/auth/logout');
export const getMe = () => api.get('/users/me');
