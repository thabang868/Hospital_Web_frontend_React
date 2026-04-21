import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Pill, Bell, Users, Activity, Stethoscope, MapPin, Plus, ShieldAlert, Clock, ChevronRight, Sparkles, Calendar,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import * as dashboardApi from '../api/dashboard.api';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Alert from '../components/ui/Alert';
import { formatTimeAgo, formatTime, capitalize } from '../utils/formatters';
import { TRIAGE_LEVELS } from '../utils/constants';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [reminders, setReminders] = useState([]);
  const [recentChecks, setRecentChecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const [statsRes, remindersRes, checksRes] = await Promise.allSettled([
          dashboardApi.getDashboardStats(),
          dashboardApi.getTodayReminders(),
          dashboardApi.getRecentSymptomChecks(),
        ]);
        if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
        if (remindersRes.status === 'fulfilled') setReminders(remindersRes.value.data || []);
        if (checksRes.status === 'fulfilled') setRecentChecks(checksRes.value.data || []);
      } catch {
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const quickActions = [
    { label: 'Check Symptoms', desc: 'AI-powered assessment', icon: Stethoscope, gradient: 'from-blue-500 to-indigo-600', shadow: 'shadow-blue-500/20', path: '/symptoms' },
    { label: 'Find Healthcare', desc: 'Nearby facilities', icon: MapPin, gradient: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-500/20', path: '/map' },
    { label: 'Add Medication', desc: 'Track your meds', icon: Plus, gradient: 'from-violet-500 to-purple-600', shadow: 'shadow-violet-500/20', path: '/medications' },
    { label: 'Emergency SOS', desc: 'Get help fast', icon: ShieldAlert, gradient: 'from-red-500 to-rose-600', shadow: 'shadow-red-500/20', path: '/emergency' },
  ];

  const statCards = [
    { label: 'Active Medications', value: stats?.active_medications ?? 0, icon: Pill, gradient: 'from-blue-500 to-indigo-600', bgClass: 'bg-blue-50' },
    { label: "Today's Reminders", value: stats?.today_reminders ?? 0, icon: Bell, gradient: 'from-amber-500 to-orange-600', bgClass: 'bg-amber-50' },
    { label: 'Family Members', value: stats?.family_members ?? 0, icon: Users, gradient: 'from-emerald-500 to-teal-600', bgClass: 'bg-emerald-50' },
    { label: 'Symptom Checks', value: stats?.recent_checks ?? 0, icon: Activity, gradient: 'from-violet-500 to-purple-600', bgClass: 'bg-violet-50' },
  ];

  if (loading) {
    return <LoadingSpinner size="lg" message="Loading your dashboard..." className="min-h-[50vh]" />;
  }

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="space-y-8 animate-fadeIn">
      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}

      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800">
            {greeting}, <span className="gradient-text">{user?.first_name}</span>
          </h1>
          <div className="flex items-center gap-2 mt-1.5">
            <Calendar className="h-4 w-4 text-slate-400" />
            <p className="text-slate-500 text-sm">{today}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, gradient, bgClass }, i) => (
          <div
            key={label}
            className={`bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-[1.02] animate-slideUp stagger-${i + 1}`}
            style={{ animationFillMode: 'both' }}
          >
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
                <Icon className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-800">{value}</p>
                <p className="text-xs font-medium text-slate-500">{label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {quickActions.map(({ label, desc, icon: Icon, gradient, shadow, path }) => (
            <button
              key={label}
              onClick={() => navigate(path)}
              className={`group flex flex-col items-center gap-3 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl ${shadow} transition-all duration-300 hover:scale-[1.03] hover:-translate-y-1`}
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110`}>
                <Icon className="h-6 w-6 text-white" />
              </div>
              <div className="text-center">
                <span className="text-sm font-semibold text-slate-700 block">{label}</span>
                <span className="text-[11px] text-slate-400">{desc}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Today's Reminders */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-500" />
              <h3 className="font-bold text-slate-800">Today&apos;s Reminders</h3>
            </div>
            <span className="text-xs font-medium text-slate-400">{reminders.length} total</span>
          </div>
          <div className="p-5">
            {reminders.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-6">No reminders for today</p>
            ) : (
              <div className="space-y-3">
                {reminders.slice(0, 5).map((reminder, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
                      <Pill className="h-4 w-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-700 truncate">{reminder.medication_name}</p>
                      <p className="text-xs text-slate-400">{reminder.dosage} - {formatTime(reminder.time)}</p>
                    </div>
                    <Badge color={reminder.taken ? 'green' : 'yellow'}>
                      {reminder.taken ? 'Taken' : 'Pending'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Symptom Checks */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-blue-500" />
              <h3 className="font-bold text-slate-800">Recent Symptom Checks</h3>
            </div>
            <button
              onClick={() => navigate('/symptoms')}
              className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-0.5 transition-colors"
            >
              View all <ChevronRight className="h-3 w-3" />
            </button>
          </div>
          <div className="p-5">
            {recentChecks.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-6">No recent symptom checks</p>
            ) : (
              <div className="space-y-3">
                {recentChecks.slice(0, 5).map((check) => {
                  const triage = TRIAGE_LEVELS[check.triage_level];
                  return (
                    <div
                      key={check._id || check.id}
                      onClick={() => navigate(`/symptoms/${check._id || check.id}`)}
                      className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-all"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-700 truncate">
                          {(() => {
                            const s = check.symptoms;
                            const arr = Array.isArray(s) ? s : typeof s === 'string' ? (() => { try { const p = JSON.parse(s); return Array.isArray(p) ? p : [s]; } catch { return [s]; } })() : [];
                            return arr.slice(0, 3).join(', ');
                          })()}
                        </p>
                        <p className="text-xs text-slate-400">{formatTimeAgo(check.created_at)}</p>
                      </div>
                      <Badge color={
                        check.triage_level === 'emergency' ? 'red' :
                        check.triage_level === 'urgent' ? 'orange' :
                        check.triage_level === 'semi-urgent' ? 'yellow' : 'green'
                      }>
                        {triage?.label || capitalize(check.triage_level)}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
