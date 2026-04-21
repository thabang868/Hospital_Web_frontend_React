import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Edit2, Trash2, Pill, Stethoscope, Clock } from 'lucide-react';
import * as familyApi from '../api/family.api';
import { familyMemberSchema } from '../utils/validators';
import { RELATIONSHIPS, GENDERS, TRIAGE_LEVELS } from '../utils/constants';
import { formatDate, formatTimeAgo, capitalize, calculateAge } from '../utils/formatters';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Alert from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';

function EditMemberForm({ member, onSubmit, onCancel, loading }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(familyMemberSchema),
    defaultValues: { first_name: member.first_name || '', last_name: member.last_name || '', relationship: member.relationship || '', date_of_birth: member.date_of_birth?.split('T')[0] || '', gender: member.gender || '' },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Input label="First name" error={errors.first_name?.message} {...register('first_name')} />
        <Input label="Last name" error={errors.last_name?.message} {...register('last_name')} />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-600 mb-1.5">Relationship</label>
        <select {...register('relationship')} className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all">
          <option value="">Select</option>
          {RELATIONSHIPS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        {errors.relationship && <p className="mt-1.5 text-xs font-medium text-red-500">{errors.relationship.message}</p>}
      </div>
      <Input label="Date of birth" type="date" {...register('date_of_birth')} />
      <div>
        <label className="block text-sm font-medium text-slate-600 mb-1.5">Gender</label>
        <select {...register('gender')} className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all">
          <option value="">Select</option>
          {GENDERS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
        </select>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="secondary" type="button" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>Save Changes</Button>
      </div>
    </form>
  );
}

export default function FamilyMemberDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState(null);
  const [medications, setMedications] = useState([]);
  const [symptomHistory, setSymptomHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [mRes, medsRes, sRes] = await Promise.allSettled([familyApi.getFamilyMember(id), familyApi.getFamilyMemberMedications(id), familyApi.getFamilyMemberSymptomHistory(id)]);
      if (mRes.status === 'fulfilled') setMember(mRes.value.data);
      if (medsRes.status === 'fulfilled') setMedications(medsRes.value.data || []);
      if (sRes.status === 'fulfilled') setSymptomHistory(sRes.value.data || []);
    } catch { setError('Failed to load details'); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleEdit = async (data) => {
    try { setSubmitting(true); const { data: updated } = await familyApi.updateFamilyMember(id, data); setMember(updated); setShowEditModal(false); }
    catch (err) { setError(err.response?.data?.message || 'Failed to update'); } finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Remove this family member?')) return;
    try { await familyApi.deleteFamilyMember(id); navigate('/family'); }
    catch (err) { setError(err.response?.data?.message || 'Failed to delete'); }
  };

  if (loading) return <LoadingSpinner size="lg" className="min-h-[50vh]" />;
  if (!member) return <Alert variant="error">Family member not found</Alert>;

  const age = calculateAge(member.date_of_birth);

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-fadeIn">
      <button onClick={() => navigate('/family')} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 font-medium transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Family
      </button>

      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <Avatar firstName={member.first_name} lastName={member.last_name} size="xl" />
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-xl font-extrabold text-slate-800">{member.first_name} {member.last_name}</h1>
            <Badge color="blue" className="mt-1">{capitalize(member.relationship)}</Badge>
            {age !== null && <p className="text-sm text-slate-400 mt-1">{age} years old</p>}
            {member.gender && <p className="text-sm text-slate-400">{capitalize(member.gender)}</p>}
            {member.date_of_birth && <p className="text-sm text-slate-400">Born: {formatDate(member.date_of_birth)}</p>}
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setShowEditModal(true)}><Edit2 className="h-3.5 w-3.5" /> Edit</Button>
            <Button size="sm" variant="danger" onClick={handleDelete}><Trash2 className="h-3.5 w-3.5" /> Remove</Button>
          </div>
        </div>
      </div>

      {/* Medications */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 mb-3">Medications</h2>
        {medications.length === 0 ? (
          <EmptyState icon={Pill} title="No medications" description="No medications recorded" />
        ) : (
          <div className="space-y-2">
            {medications.map((med) => (
              <div key={med._id || med.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                  <Pill className="h-4 w-4 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-700">{med.name}</p>
                  <p className="text-xs text-slate-400">{med.dosage} - {capitalize(med.frequency)}</p>
                </div>
                <Badge color={med.active ? 'green' : 'gray'}>{med.active ? 'Active' : 'Inactive'}</Badge>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Symptom History */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 mb-3">Symptom Check History</h2>
        {symptomHistory.length === 0 ? (
          <EmptyState icon={Stethoscope} title="No checks" description="No symptom checks yet" />
        ) : (
          <div className="space-y-2">
            {symptomHistory.map((check) => {
              const triage = TRIAGE_LEVELS[check.triage_level];
              return (
                <div key={check._id || check.id} onClick={() => navigate(`/symptoms/${check._id || check.id}`)} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-4 cursor-pointer hover:shadow-lg transition-all">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: triage?.bgColor || '#f3f4f6' }}>
                    <Stethoscope className="h-4 w-4" style={{ color: triage?.color || '#6b7280' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-700 truncate">{check.symptoms?.join(', ')}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Clock className="h-3 w-3 text-slate-400" />
                      <span className="text-xs text-slate-400">{formatTimeAgo(check.created_at)}</span>
                    </div>
                  </div>
                  <Badge color={check.triage_level === 'emergency' ? 'red' : check.triage_level === 'urgent' ? 'orange' : 'green'}>
                    {triage?.label || capitalize(check.triage_level)}
                  </Badge>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Edit Family Member">
        <EditMemberForm member={member} onSubmit={handleEdit} onCancel={() => setShowEditModal(false)} loading={submitting} />
      </Modal>
    </div>
  );
}
