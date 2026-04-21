import { format, formatDistanceToNow, parseISO, isValid } from 'date-fns';
import { TRIAGE_LEVELS } from './constants';

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
  if (!isValid(date)) return '';
  return format(date, 'MMM d, yyyy');
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '';
  const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
  if (!isValid(date)) return '';
  return format(date, 'MMM d, yyyy h:mm a');
};

export const formatTimeAgo = (dateStr) => {
  if (!dateStr) return '';
  const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
  if (!isValid(date)) return '';
  return formatDistanceToNow(date, { addSuffix: true });
};

export const formatTime = (dateStr) => {
  if (!dateStr) return '';
  const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
  if (!isValid(date)) return '';
  return format(date, 'h:mm a');
};

export const formatPhone = (phone) => {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  return phone;
};

export const getInitials = (firstName, lastName) => {
  const first = firstName ? firstName.charAt(0).toUpperCase() : '';
  const last = lastName ? lastName.charAt(0).toUpperCase() : '';
  return `${first}${last}` || '?';
};

export const calculateAge = (dateOfBirth) => {
  if (!dateOfBirth) return null;
  const dob = typeof dateOfBirth === 'string' ? parseISO(dateOfBirth) : dateOfBirth;
  if (!isValid(dob)) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
};

export const formatAge = (dateOfBirth) => {
  const age = calculateAge(dateOfBirth);
  return age !== null ? age : '';
};

export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).replace(/_/g, ' ');
};

export const truncate = (str, length = 50) => {
  if (!str) return '';
  return str.length > length ? str.slice(0, length) + '...' : str;
};

export const getTriageColor = (level) => {
  const colors = {
    emergency: 'text-red-700 bg-red-100 border-red-300',
    urgent: 'text-amber-700 bg-amber-100 border-amber-300',
    'semi-urgent': 'text-sky-700 bg-sky-100 border-sky-300',
    'non-urgent': 'text-green-700 bg-green-100 border-green-300',
    'self-care': 'text-violet-700 bg-violet-100 border-violet-300',
  };
  return colors[level] || 'text-gray-700 bg-gray-100 border-gray-300';
};

export const getTriageConfig = (level) => {
  const config = TRIAGE_LEVELS[level];
  if (!config) {
    return {
      label: capitalize(level) || 'Unknown',
      gradient: 'from-gray-500 to-gray-600',
      bgClass: 'bg-gray-50',
      textClass: 'text-gray-700',
      borderClass: 'border-gray-200',
    };
  }
  return config;
};
