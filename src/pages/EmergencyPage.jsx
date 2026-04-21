import { useState, useEffect, useRef, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, Phone, Plus, Edit2, Trash2, Clock, Shield, X, Siren, PhoneCall } from 'lucide-react';
import * as emergencyApi from '../api/emergency.api';
import { useSocket } from '../context/SocketContext';
import { useGeolocation } from '../hooks/useGeolocation';
import { emergencyContactSchema } from '../utils/validators';
import { formatDateTime } from '../utils/formatters';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import Alert from '../components/ui/Alert';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';

const SA_NUMBERS = [
  { name: 'Netcare 911', number: '082 911', icon: '🏥' },
  { name: 'ER24', number: '084 124', icon: '🚑' },
  { name: 'SAPS (Police)', number: '10111', icon: '🚔' },
  { name: 'Ambulance', number: '10177', icon: '🚒' },
];

function EmergencyButton({ onTrigger, disabled }) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const animRef = useRef(null);
  const startTimeRef = useRef(null);
  const HOLD_DURATION = 3000;

  const startHold = useCallback(() => {
    if (disabled) return;
    setHolding(true);
    startTimeRef.current = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTimeRef.current;
      const pct = Math.min(elapsed / HOLD_DURATION, 1);
      setProgress(pct);
      if (pct >= 1) { setHolding(false); setProgress(0); onTrigger(); }
      else animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
  }, [disabled, onTrigger]);

  const stopHold = useCallback(() => {
    setHolding(false); setProgress(0);
    if (animRef.current) cancelAnimationFrame(animRef.current);
  }, []);

  useEffect(() => () => { if (animRef.current) cancelAnimationFrame(animRef.current); }, []);

  const circumference = 2 * Math.PI * 90;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative">
        {/* Pulse rings */}
        {!disabled && (
          <>
            <div className="absolute inset-0 rounded-full bg-red-500/10 animate-pulse-ring" />
            <div className="absolute inset-0 rounded-full bg-red-500/5 animate-pulse-ring" style={{ animationDelay: '0.5s' }} />
          </>
        )}
        <svg className="w-52 h-52 -rotate-90" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="90" fill="none" stroke="#FEE2E2" strokeWidth="6" />
          <circle cx="100" cy="100" r="90" fill="none" stroke="url(#redGrad)" strokeWidth="6" strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} className="transition-none" />
          <defs>
            <linearGradient id="redGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#F43F5E" />
            </linearGradient>
          </defs>
        </svg>
        <button
          onMouseDown={startHold} onMouseUp={stopHold} onMouseLeave={stopHold} onTouchStart={startHold} onTouchEnd={stopHold}
          disabled={disabled}
          className={`absolute inset-0 m-auto w-40 h-40 rounded-full flex flex-col items-center justify-center transition-all duration-200 ${
            holding ? 'bg-red-700 scale-95 shadow-2xl shadow-red-500/40' : 'bg-gradient-to-br from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 shadow-2xl shadow-red-500/30 hover:shadow-red-500/40 active:scale-95'
          } text-white disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          <AlertTriangle className="h-10 w-10 mb-1" />
          <span className="text-sm font-extrabold uppercase tracking-widest">
            {holding ? `${Math.ceil((1 - progress) * 3)}s` : 'SOS'}
          </span>
        </button>
      </div>
      <p className="text-sm text-slate-500 text-center font-medium">
        Press and hold for 3 seconds to trigger emergency alert
      </p>
    </div>
  );
}

function ContactForm({ onSubmit, onCancel, defaultValues, loading }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(emergencyContactSchema),
    defaultValues: defaultValues || { name: '', phone: '', relationship: '' },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Contact name" error={errors.name?.message} {...register('name')} />
      <Input label="Phone number" type="tel" error={errors.phone?.message} {...register('phone')} />
      <Input label="Relationship" error={errors.relationship?.message} {...register('relationship')} />
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="secondary" type="button" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>Save Contact</Button>
      </div>
    </form>
  );
}

export default function EmergencyPage() {
  const { emergencyAlert, setEmergencyAlert } = useSocket();
  const { position } = useGeolocation();
  const [contacts, setContacts] = useState([]);
  const [alertHistory, setAlertHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [editContact, setEditContact] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [aRes, cRes, hRes] = await Promise.allSettled([emergencyApi.getActiveAlert(), emergencyApi.getEmergencyContacts(), emergencyApi.getAlertHistory()]);
      if (aRes.status === 'fulfilled' && aRes.value.data) setEmergencyAlert(aRes.value.data);
      if (cRes.status === 'fulfilled') setContacts(cRes.value.data || []);
      if (hRes.status === 'fulfilled') setAlertHistory(hRes.value.data || []);
    } catch { setError('Failed to load emergency data'); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleTrigger = async () => {
    try {
      setTriggering(true); setError('');
      const locationData = position ? { latitude: position.lat, longitude: position.lng } : {};
      const { data } = await emergencyApi.triggerEmergency(locationData);
      setEmergencyAlert(data);
      setSuccess('Emergency alert triggered. Help is on the way.');
      fetchData();
    } catch (err) { setError(err.response?.data?.message || 'Failed to trigger'); } finally { setTriggering(false); }
  };

  const handleCancel = async () => {
    if (!emergencyAlert) return;
    try { await emergencyApi.cancelEmergency(emergencyAlert._id || emergencyAlert.id); setEmergencyAlert(null); setSuccess('Alert cancelled'); fetchData(); }
    catch (err) { setError(err.response?.data?.message || 'Failed to cancel'); }
  };

  const handleAddContact = async (data) => { try { setSubmitting(true); await emergencyApi.createEmergencyContact(data); setShowContactModal(false); fetchData(); } catch (err) { setError(err.response?.data?.message || 'Failed'); } finally { setSubmitting(false); } };
  const handleEditContact = async (data) => { try { setSubmitting(true); await emergencyApi.updateEmergencyContact(editContact._id || editContact.id, data); setEditContact(null); setShowContactModal(false); fetchData(); } catch (err) { setError(err.response?.data?.message || 'Failed'); } finally { setSubmitting(false); } };
  const handleDeleteContact = async (id) => { if (!window.confirm('Remove this contact?')) return; try { await emergencyApi.deleteEmergencyContact(id); fetchData(); } catch (err) { setError(err.response?.data?.message || 'Failed'); } };

  if (loading) return <LoadingSpinner size="lg" className="min-h-[50vh]" />;

  return (
    <div className="space-y-8 max-w-3xl mx-auto animate-fadeIn">
      <h1 className="text-3xl font-extrabold text-slate-800">Emergency</h1>

      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>}

      {emergencyAlert && (
        <div className="bg-gradient-to-r from-red-50 to-rose-50 border-2 border-red-200 rounded-2xl p-6 animate-slideDown">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-lg shadow-red-500/30 animate-pulse-gentle">
                <Siren className="h-7 w-7 text-white" />
              </div>
              <div>
                <p className="text-lg font-extrabold text-red-800">Emergency Alert Active</p>
                <p className="text-sm text-red-600">Triggered {formatDateTime(emergencyAlert.created_at || emergencyAlert.triggered_at)}</p>
              </div>
            </div>
            <Button variant="secondary" onClick={handleCancel} className="border-red-200 text-red-600 hover:bg-red-100">
              <X className="h-4 w-4" /> Cancel
            </Button>
          </div>
        </div>
      )}

      {/* SOS button */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm py-12">
        <EmergencyButton onTrigger={handleTrigger} disabled={triggering || !!emergencyAlert} />
      </div>

      {/* SA Emergency Numbers */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 mb-3">SA Emergency Numbers</h2>
        <div className="grid grid-cols-2 gap-3">
          {SA_NUMBERS.map((num) => (
            <a key={num.number} href={`tel:${num.number.replace(/\s/g, '')}`} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-3 hover:shadow-lg hover:scale-[1.02] transition-all">
              <span className="text-2xl">{num.icon}</span>
              <div>
                <p className="text-sm font-bold text-slate-700">{num.name}</p>
                <p className="text-xs text-blue-600 font-semibold">{num.number}</p>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Contacts */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-slate-800">Emergency Contacts</h2>
          <Button size="sm" onClick={() => { setEditContact(null); setShowContactModal(true); }}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        </div>
        {contacts.length === 0 ? (
          <EmptyState icon={Phone} title="No emergency contacts" description="Add contacts to be notified during alerts" actionLabel="Add Contact" onAction={() => { setEditContact(null); setShowContactModal(true); }} />
        ) : (
          <div className="space-y-3">
            {contacts.map((c) => {
              const cId = c._id || c.id;
              return (
                <div key={cId} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
                    <Phone className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-700">{c.name}</p>
                    <p className="text-xs text-slate-400">{c.phone} - {c.relationship}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => { setEditContact(c); setShowContactModal(true); }} className="p-2 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all"><Edit2 className="h-4 w-4" /></button>
                    <button onClick={() => handleDeleteContact(cId)} className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* History */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 mb-3">Alert History</h2>
        {alertHistory.length === 0 ? (
          <EmptyState icon={Shield} title="No alert history" description="Past alerts will appear here" />
        ) : (
          <div className="space-y-3">
            {alertHistory.map((alert) => (
              <div key={alert._id || alert.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${alert.status === 'active' ? 'bg-red-50' : 'bg-slate-50'}`}>
                  <AlertTriangle className={`h-5 w-5 ${alert.status === 'active' ? 'text-red-600' : 'text-slate-400'}`} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-700">Emergency Alert</p>
                  <div className="flex items-center gap-1 text-xs text-slate-400"><Clock className="h-3 w-3" />{formatDateTime(alert.created_at || alert.triggered_at)}</div>
                </div>
                <Badge color={alert.status === 'active' ? 'red' : alert.status === 'cancelled' ? 'yellow' : 'green'}>
                  {alert.status === 'active' ? 'Active' : alert.status === 'cancelled' ? 'Cancelled' : 'Resolved'}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={showContactModal} onClose={() => { setShowContactModal(false); setEditContact(null); }} title={editContact ? 'Edit Contact' : 'Add Emergency Contact'}>
        <ContactForm onSubmit={editContact ? handleEditContact : handleAddContact} onCancel={() => { setShowContactModal(false); setEditContact(null); }} defaultValues={editContact || undefined} loading={submitting} />
      </Modal>
    </div>
  );
}
