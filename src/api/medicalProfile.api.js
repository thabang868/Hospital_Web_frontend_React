import api from './axios';

export const getProfile = () => api.get('/medical-profile');
export const createProfile = (data) => api.post('/medical-profile', data);
export const updateProfile = (data) => api.put('/medical-profile', data);
