import api from './axios';

export const getAll = () => api.get('/family');
export const getOne = (id) => api.get(`/family/${id}`);
export const create = (data) => api.post('/family', data);
export const update = (id, data) => api.put(`/family/${id}`, data);
export const remove = (id) => api.delete(`/family/${id}`);

export const getFamilyMembers = () => api.get('/family').then((r) => r);
export const getFamilyMember = (id) => api.get(`/family/${id}`).then((r) => r);
export const createFamilyMember = (data) => api.post('/family', data).then((r) => r);
export const updateFamilyMember = (id, data) => api.put(`/family/${id}`, data).then((r) => r);
export const deleteFamilyMember = (id) => api.delete(`/family/${id}`).then((r) => r);
export const getFamilyMemberMedications = (id) => api.get(`/family/${id}/medications`).then((r) => r);
export const getFamilyMemberSymptomHistory = (id) => api.get(`/family/${id}/symptoms`).then((r) => r);
