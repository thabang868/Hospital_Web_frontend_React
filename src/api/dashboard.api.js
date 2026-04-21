import api from './axios';

export const getDashboardStats = async () => {
  const [medsRes, remindersRes, familyRes, checksRes] = await Promise.allSettled([
    api.get('/medications?active=true'),
    api.get('/reminders/today'),
    api.get('/family'),
    api.get('/symptoms/history?limit=5'),
  ]);

  // After axios interceptor unwrap, response.data is the actual array/object
  const activeMeds = medsRes.status === 'fulfilled' ? (Array.isArray(medsRes.value.data) ? medsRes.value.data : []) : [];
  const todayReminders = remindersRes.status === 'fulfilled' ? (Array.isArray(remindersRes.value.data) ? remindersRes.value.data : []) : [];
  const familyMembers = familyRes.status === 'fulfilled' ? (Array.isArray(familyRes.value.data) ? familyRes.value.data : []) : [];
  const recentChecks = checksRes.status === 'fulfilled' ? (Array.isArray(checksRes.value.data) ? checksRes.value.data : []) : [];

  return {
    data: {
      active_medications: activeMeds.length,
      today_reminders: todayReminders.length,
      family_members: familyMembers.length,
      recent_checks: recentChecks.length,
    },
  };
};

export const getTodayReminders = async () => {
  const response = await api.get('/reminders/today');
  return { data: Array.isArray(response.data) ? response.data : [] };
};

export const getRecentSymptomChecks = async () => {
  const response = await api.get('/symptoms/history?limit=5');
  return { data: Array.isArray(response.data) ? response.data : [] };
};

export const getFamilyOverview = async () => {
  const response = await api.get('/family');
  return { data: Array.isArray(response.data) ? response.data : [] };
};
