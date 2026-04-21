import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Pill, ChevronDown, ChevronUp, Edit2, Trash2, BarChart3, Clock, Bell, BellRing, Check, X } from 'lucide-react';
import * as medsApi from '../api/medications.api';
import * as remindersApi from '../api/reminders.api';
import { medicationSchema } from '../utils/validators';
import { MEDICATION_FREQUENCIES } from '../utils/constants';
import { formatDate, capitalize } from '../utils/formatters';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Alert from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function MedicationForm({ onSubmit, onCancel, defaultValues, loading }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(medicationSchema),
    defaultValues: defaultValues || { name: '', dosage: '', frequency: '', start_date: '', end_date: '', notes: '', active: true },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Medication name" error={errors.name?.message} {...register('name')} />
      <Input label="Dosage" placeholder="e.g., 500mg" error={errors.dosage?.message} {...register('dosage')} />
      <div>
        <label className="block text-sm font-medium text-slate-600 mb-1.5">Frequency</label>
        <select {...register('frequency')} className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white">
          <option value="">Select frequency</option>
          {MEDICATION_FREQUENCIES.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
        </select>
        {errors.frequency && <p className="mt-1.5 text-xs font-medium text-red-500">{errors.frequency.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label="Start date" type="date" {...register('start_date')} />
        <Input label="End date" type="date" {...register('end_date')} />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-600 mb-1.5">Notes (optional)</label>
        <textarea {...register('notes')} rows={2} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none transition-all" />
      </div>
      <div className="flex items-center gap-2">
        <input type="checkbox" id="active" {...register('active')} className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
        <label htmlFor="active" className="text-sm text-slate-600">Currently active</label>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="secondary" type="button" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>Save Medication</Button>
      </div>
    </form>
  );
}

function ReminderForm({ medicationId, onSaved, onCancel }) {
  const [time, setTime] = useState('08:00');
  const [days, setDays] = useState([0, 1, 2, 3, 4, 5, 6]);
  const [saving, setSaving] = useState(false);

  const toggleDay = (d) => setDays((prev) => prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort());

  const handleSave = async () => {
    if (days.length === 0) return;
    setSaving(true);
    try {
      await remindersApi.createReminder({ medication_id: medicationId, reminder_time: time, days_of_week: days });
      onSaved();
    } catch { /* ignore */ }
    finally { setSaving(false); }
  };

  return (
    <div className="bg-blue-50/50 rounded-xl p-4 border border-blue-100 space-y-3">
      <p className="text-sm font-semibold text-slate-700">Add Reminder</p>
      <div>
        <label className="text-xs text-slate-500 block mb-1">Time</label>
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="h-10 rounded-lg border border-slate-200 px-3 text-sm w-36" />
      </div>
      <div>
        <label className="text-xs text-slate-500 block mb-1">Days</label>
        <div className="flex gap-1.5">
          {DAYS.map((label, i) => (
            <button key={i} type="button" onClick={() => toggleDay(i)} className={`w-9 h-9 rounded-lg text-xs font-bold transition-all ${days.includes(i) ? 'bg-blue-600 text-white shadow-md' : 'bg-white border border-slate-200 text-slate-500 hover:border-blue-300'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex gap-2 pt-1">
        <Button size="sm" onClick={handleSave} loading={saving}><Bell className="h-3.5 w-3.5" /> Set Reminder</Button>
        <Button size="sm" variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  );
}

export default function MedicationsPage() {
  const [medications, setMedications] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [todayReminders, setTodayReminders] = useState([]);
  const [adherenceStats, setAdherenceStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMed, setEditMed] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [showReminderFor, setShowReminderFor] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [medsRes, remRes, todayRes, adhRes] = await Promise.allSettled([
        medsApi.getMedications(),
        remindersApi.getReminders(),
        remindersApi.getTodayReminders(),
        medsApi.getAdherenceStats(),
      ]);
      if (medsRes.status === 'fulfilled') setMedications(medsRes.value.data || []);
      if (remRes.status === 'fulfilled') setReminders(remRes.value.data || []);
      if (todayRes.status === 'fulfilled') setTodayReminders(todayRes.value.data || []);
      if (adhRes.status === 'fulfilled') setAdherenceStats(adhRes.value.data || []);
    } catch { setError('Failed to load medications'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleAdd = async (data) => {
    try { setSubmitting(true); await medsApi.createMedication(data); setShowModal(false); fetchAll(); }
    catch (err) { setError(err.response?.data?.message || 'Failed to add medication'); }
    finally { setSubmitting(false); }
  };

  const handleEdit = async (data) => {
    try { setSubmitting(true); await medsApi.updateMedication(editMed._id || editMed.id, data); setEditMed(null); setShowModal(false); fetchAll(); }
    catch (err) { setError(err.response?.data?.message || 'Failed to update medication'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this medication?')) return;
    try { await medsApi.deleteMedication(id); fetchAll(); }
    catch (err) { setError(err.response?.data?.message || 'Failed to delete medication'); }
  };

  const handleTaken = async (reminderId) => {
    try { await remindersApi.markTaken(reminderId); fetchAll(); }
    catch { /* ignore */ }
  };

  const handleSkip = async (reminderId) => {
    try { await remindersApi.markSkipped(reminderId); fetchAll(); }
    catch { /* ignore */ }
  };

  const handleDeleteReminder = async (reminderId) => {
    try { await remindersApi.deleteReminder(reminderId); fetchAll(); }
    catch { /* ignore */ }
  };

  const getMedReminders = (medId) => reminders.filter((r) => r.medication_id === medId);

  if (loading) return <LoadingSpinner size="lg" message="Loading medications..." className="min-h-[50vh]" />;

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800">Medications</h1>
          <p className="text-slate-500 mt-1">Manage medications, set reminders, and track adherence</p>
        </div>
        <Button onClick={() => { setEditMed(null); setShowModal(true); }}>
          <Plus className="h-4 w-4" /> Add Medication
        </Button>
      </div>

      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}

      {/* Today's Reminders */}
      {todayReminders.length > 0 && (
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white shadow-xl shadow-blue-500/20">
          <div className="flex items-center gap-2 mb-4">
            <BellRing className="h-5 w-5" />
            <h2 className="font-bold text-lg">Today's Reminders</h2>
            <Badge color="white" className="ml-auto bg-white/20 text-white border-0">{todayReminders.length}</Badge>
          </div>
          <div className="space-y-2">
            {todayReminders.map((r) => {
              const timeStr = r.reminder_time?.slice(0, 5);
              const isTaken = r.status === 'taken' || r.last_taken_at;
              return (
                <div key={r.id} className={`flex items-center gap-3 p-3 rounded-xl ${isTaken ? 'bg-white/10' : 'bg-white/20'}`}>
                  <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-bold ${isTaken ? 'line-through opacity-60' : ''}`}>{r.medication_name || r.name}</p>
                    <p className="text-xs opacity-80">{r.dosage} - {timeStr}</p>
                  </div>
                  {!isTaken ? (
                    <div className="flex gap-1.5">
                      <button onClick={() => handleTaken(r.id)} className="w-8 h-8 rounded-lg bg-green-500 flex items-center justify-center hover:bg-green-400 transition-colors" title="Mark as taken">
                        <Check className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleSkip(r.id)} className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors" title="Skip">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <Badge color="green" className="bg-green-500/30 text-white border-0">Taken</Badge>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Adherence Chart */}
      {adherenceStats.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            <h3 className="font-bold text-slate-800">Adherence Overview</h3>
          </div>
          <div className="p-6">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={adherenceStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="taken" fill="url(#blueGradient)" radius={[6, 6, 0, 0]} name="Taken" />
                <Bar dataKey="missed" fill="#e2e8f0" radius={[6, 6, 0, 0]} name="Missed" />
                <defs>
                  <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Medications List */}
      {medications.length === 0 ? (
        <EmptyState icon={Pill} title="No medications added" description="Add your medications to track them and get reminders" actionLabel="Add Medication" onAction={() => setShowModal(true)} />
      ) : (
        <div className="space-y-3">
          {medications.map((med) => {
            const id = med._id || med.id;
            const isExpanded = expandedId === id;
            const freqLabel = MEDICATION_FREQUENCIES.find((f) => f.value === med.frequency)?.label || capitalize(med.frequency);
            const medReminders = getMedReminders(id);
            return (
              <div key={id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden">
                <div className="p-5 flex items-center gap-4 cursor-pointer" onClick={() => setExpandedId(isExpanded ? null : id)}>
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20 flex-shrink-0">
                    <Pill className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800">{med.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-slate-500">{med.dosage}</span>
                      <span className="text-slate-300">-</span>
                      <span className="text-xs text-slate-500">{freqLabel}</span>
                      {medReminders.length > 0 && (
                        <>
                          <span className="text-slate-300">-</span>
                          <Bell className="h-3 w-3 text-blue-500" />
                          <span className="text-xs text-blue-500">{medReminders.length} reminder{medReminders.length > 1 ? 's' : ''}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <Badge color={med.active ? 'green' : 'gray'}>{med.active ? 'Active' : 'Inactive'}</Badge>
                  {isExpanded ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                </div>
                {isExpanded && (
                  <div className="px-5 pb-5 pt-0 border-t border-slate-100 mt-0 space-y-4 animate-slideDown">
                    <div className="pt-4 space-y-2">
                      {med.start_date && <p className="text-sm text-slate-600"><span className="font-medium">Start date:</span> {formatDate(med.start_date)}</p>}
                      {med.end_date && <p className="text-sm text-slate-600"><span className="font-medium">End date:</span> {formatDate(med.end_date)}</p>}
                      {med.notes && <p className="text-sm text-slate-600"><span className="font-medium">Notes:</span> {med.notes}</p>}
                    </div>

                    {/* Reminders for this medication */}
                    {medReminders.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Reminders</p>
                        {medReminders.map((rem) => (
                          <div key={rem.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                            <Clock className="h-4 w-4 text-blue-500 flex-shrink-0" />
                            <span className="text-sm font-semibold text-slate-700">{rem.reminder_time?.slice(0, 5)}</span>
                            <div className="flex gap-1">
                              {DAYS.map((d, i) => (
                                <span key={i} className={`w-6 h-6 rounded text-[10px] flex items-center justify-center font-bold ${rem.days_of_week?.includes(i) ? 'bg-blue-100 text-blue-700' : 'text-slate-300'}`}>
                                  {d[0]}
                                </span>
                              ))}
                            </div>
                            <button onClick={() => handleDeleteReminder(rem.id)} className="ml-auto text-slate-400 hover:text-red-500 transition-colors" title="Remove reminder">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add reminder form */}
                    {showReminderFor === id ? (
                      <ReminderForm medicationId={id} onSaved={() => { setShowReminderFor(null); fetchAll(); }} onCancel={() => setShowReminderFor(null)} />
                    ) : null}

                    <div className="flex gap-2 pt-2">
                      <Button size="sm" variant="secondary" onClick={() => setShowReminderFor(showReminderFor === id ? null : id)}>
                        <Bell className="h-3.5 w-3.5" /> {showReminderFor === id ? 'Cancel' : 'Add Reminder'}
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => { setEditMed(med); setShowModal(true); }}>
                        <Edit2 className="h-3.5 w-3.5" /> Edit
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => handleDelete(id)}>
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditMed(null); }} title={editMed ? 'Edit Medication' : 'Add Medication'}>
        <MedicationForm onSubmit={editMed ? handleEdit : handleAdd} onCancel={() => { setShowModal(false); setEditMed(null); }} defaultValues={editMed || undefined} loading={submitting} />
      </Modal>
    </div>
  );
}
