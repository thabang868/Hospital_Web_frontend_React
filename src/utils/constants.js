export const API_BASE_URL = '/api';

export const TRIAGE_LEVELS = {
  emergency: {
    label: 'Emergency',
    color: '#DC2626',
    bgColor: '#FEF2F2',
    textColor: '#991B1B',
    borderColor: '#FECACA',
    gradient: 'from-red-500 to-rose-600',
    bgClass: 'bg-red-50',
    textClass: 'text-red-700',
    borderClass: 'border-red-200',
    badgeClass: 'bg-red-100 text-red-800',
  },
  urgent: {
    label: 'Urgent',
    color: '#F59E0B',
    bgColor: '#FFFBEB',
    textColor: '#92400E',
    borderColor: '#FDE68A',
    gradient: 'from-amber-500 to-orange-600',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-700',
    borderClass: 'border-amber-200',
    badgeClass: 'bg-amber-100 text-amber-800',
  },
  'semi-urgent': {
    label: 'Semi-Urgent',
    color: '#0EA5E9',
    bgColor: '#F0F9FF',
    textColor: '#075985',
    borderColor: '#BAE6FD',
    gradient: 'from-sky-500 to-cyan-600',
    bgClass: 'bg-sky-50',
    textClass: 'text-sky-700',
    borderClass: 'border-sky-200',
    badgeClass: 'bg-sky-100 text-sky-800',
  },
  'non-urgent': {
    label: 'Non-Urgent',
    color: '#16A34A',
    bgColor: '#F0FDF4',
    textColor: '#166534',
    borderColor: '#BBF7D0',
    gradient: 'from-emerald-500 to-green-600',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-700',
    borderClass: 'border-emerald-200',
    badgeClass: 'bg-emerald-100 text-emerald-800',
  },
  'self-care': {
    label: 'Self-Care',
    color: '#8B5CF6',
    bgColor: '#F5F3FF',
    textColor: '#5B21B6',
    borderColor: '#DDD6FE',
    gradient: 'from-violet-500 to-purple-600',
    bgClass: 'bg-violet-50',
    textClass: 'text-violet-700',
    borderClass: 'border-violet-200',
    badgeClass: 'bg-violet-100 text-violet-800',
  },
};

export const TRIAGE_COLORS = {
  emergency: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300' },
  urgent: { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-300' },
  moderate: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-300' },
  low: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-300' },
  'self-care': { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-300' },
};

export const FACILITY_TYPES = [
  { value: 'hospital', label: 'Hospital', icon: '🏥', color: '#EF4444' },
  { value: 'clinic', label: 'Clinic', icon: '🏨', color: '#3B82F6' },
  { value: 'pharmacy', label: 'Pharmacy', icon: '💊', color: '#10B981' },
  { value: 'dentist', label: 'Dentist', icon: '🦷', color: '#8B5CF6' },
  { value: 'doctor', label: 'Doctor', icon: '👨‍⚕️', color: '#F59E0B' },
];

export const BLOOD_TYPES = [
  { value: 'A+', label: 'A+' },
  { value: 'A-', label: 'A-' },
  { value: 'B+', label: 'B+' },
  { value: 'B-', label: 'B-' },
  { value: 'AB+', label: 'AB+' },
  { value: 'AB-', label: 'AB-' },
  { value: 'O+', label: 'O+' },
  { value: 'O-', label: 'O-' },
];

export const RELATIONSHIPS = [
  { value: 'spouse', label: 'Spouse' },
  { value: 'parent', label: 'Parent' },
  { value: 'child', label: 'Child' },
  { value: 'sibling', label: 'Sibling' },
  { value: 'grandparent', label: 'Grandparent' },
  { value: 'grandchild', label: 'Grandchild' },
  { value: 'partner', label: 'Partner' },
  { value: 'friend', label: 'Friend' },
  { value: 'other', label: 'Other' },
];

export const GENDERS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

export const MEDICATION_ROUTES = [
  { value: 'oral', label: 'Oral' },
  { value: 'topical', label: 'Topical' },
  { value: 'injection', label: 'Injection' },
  { value: 'inhalation', label: 'Inhalation' },
  { value: 'sublingual', label: 'Sublingual' },
  { value: 'rectal', label: 'Rectal' },
  { value: 'transdermal', label: 'Transdermal' },
  { value: 'ophthalmic', label: 'Ophthalmic' },
  { value: 'otic', label: 'Otic' },
  { value: 'nasal', label: 'Nasal' },
  { value: 'intravenous', label: 'Intravenous' },
];

export const MEDICATION_FREQUENCIES = [
  { value: 'once_daily', label: 'Once daily' },
  { value: 'twice_daily', label: 'Twice daily' },
  { value: 'three_times_daily', label: 'Three times daily' },
  { value: 'four_times_daily', label: 'Four times daily' },
  { value: 'as_needed', label: 'As needed' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export const SYMPTOM_DURATIONS = [
  { value: 'less_than_hour', label: 'Less than an hour' },
  { value: 'few_hours', label: 'A few hours' },
  { value: '1_day', label: '1 day' },
  { value: '2_3_days', label: '2-3 days' },
  { value: '4_7_days', label: '4-7 days' },
  { value: '1_2_weeks', label: '1-2 weeks' },
  { value: 'more_than_2_weeks', label: 'More than 2 weeks' },
];

export const COMMON_SYMPTOMS = [
  'Headache', 'Fever', 'Cough', 'Sore throat', 'Fatigue',
  'Nausea', 'Vomiting', 'Diarrhea', 'Chest pain', 'Shortness of breath',
  'Dizziness', 'Back pain', 'Abdominal pain', 'Joint pain', 'Rash',
  'Muscle ache', 'Runny nose', 'Congestion', 'Chills', 'Loss of appetite',
  'Swelling', 'Numbness', 'Blurred vision', 'Ear pain', 'Insomnia',
  'Heartburn', 'Constipation', 'Anxiety', 'Weight loss', 'Night sweats',
  'Palpitations', 'Wheezing', 'Bruising', 'Itching', 'Tingling',
];
