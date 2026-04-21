import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Heart, Save, X, Plus } from 'lucide-react';
import * as medProfileApi from '../api/medicalProfile.api';
import { medicalProfileSchema } from '../utils/validators';
import { BLOOD_TYPES } from '../utils/constants';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Alert from '../components/ui/Alert';
import LoadingSpinner from '../components/ui/LoadingSpinner';

function TagInput({ value = [], onChange, placeholder }) {
  const [input, setInput] = useState('');
  const addTag = () => { const t = input.trim(); if (t && !value.includes(t)) { onChange([...value, t]); setInput(''); } };
  const removeTag = (tag) => onChange(value.filter((t) => t !== tag));

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2">
        {value.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 rounded-xl text-sm font-medium border border-blue-200">
            {tag}
            <button type="button" onClick={() => removeTag(tag)} className="hover:text-blue-900 transition-colors"><X className="h-3 w-3" /></button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }} placeholder={placeholder}
          className="flex-1 h-11 rounded-xl border border-slate-200 px-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" />
        <Button type="button" size="sm" variant="secondary" onClick={addTag}><Plus className="h-3.5 w-3.5" /></Button>
      </div>
    </div>
  );
}

export default function MedicalProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm({
    resolver: zodResolver(medicalProfileSchema),
    defaultValues: { blood_type: '', height: '', weight: '', allergies: [], chronic_conditions: [], organ_donor: false, insurance_provider: '', insurance_number: '', notes: '' },
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try { const response = await medProfileApi.getProfile(); const data = response.data; if (data) reset({ blood_type: data.blood_type || '', height: data.height_cm || data.height || '', weight: data.weight_kg || data.weight || '', allergies: data.allergies || [], chronic_conditions: data.chronic_conditions || [], organ_donor: data.organ_donor || false, insurance_provider: data.insurance_provider || '', insurance_number: data.insurance_number || '', notes: data.notes || '' }); }
      catch {} finally { setLoading(false); }
    };
    fetchProfile();
  }, [reset]);

  const onSubmit = async (data) => {
    try { setSaving(true); setError(''); const submitData = { ...data, height_cm: data.height ? parseFloat(data.height) : null, weight_kg: data.weight ? parseFloat(data.weight) : null }; await medProfileApi.updateProfile(submitData).catch(() => medProfileApi.createProfile(submitData)); setSuccess('Medical profile updated'); setTimeout(() => setSuccess(''), 3000); }
    catch (err) { setError(err.response?.data?.message || 'Failed to update'); } finally { setSaving(false); }
  };

  if (loading) return <LoadingSpinner size="lg" className="min-h-[50vh]" />;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
          <Heart className="h-5 w-5 text-white" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-800">Medical Profile</h1>
      </div>

      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
          <div className="px-6 py-4 border-b border-slate-100"><h2 className="font-bold text-slate-800">Basic Information</h2></div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">Blood Type</label>
              <select {...register('blood_type')} className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all">
                <option value="">Select blood type</option>
                {BLOOD_TYPES.map((bt) => <option key={bt.value} value={bt.value}>{bt.label}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Height (cm)" type="number" {...register('height')} />
              <Input label="Weight (kg)" type="number" {...register('weight')} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-red-400 to-rose-500" />
          <div className="px-6 py-4 border-b border-slate-100"><h2 className="font-bold text-slate-800">Allergies & Conditions</h2></div>
          <div className="p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">Allergies</label>
              <Controller name="allergies" control={control} render={({ field }) => <TagInput value={field.value} onChange={field.onChange} placeholder="Add an allergy..." />} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">Chronic Conditions</label>
              <Controller name="chronic_conditions" control={control} render={({ field }) => <TagInput value={field.value} onChange={field.onChange} placeholder="Add a condition..." />} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-emerald-400 to-teal-500" />
          <div className="px-6 py-4 border-b border-slate-100"><h2 className="font-bold text-slate-800">Additional Information</h2></div>
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-3">
              <input type="checkbox" id="organ_donor" {...register('organ_donor')} className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4" />
              <label htmlFor="organ_donor" className="text-sm text-slate-600 font-medium">Registered organ donor</label>
            </div>
            <Input label="Insurance Provider" placeholder="e.g., Discovery Health" {...register('insurance_provider')} />
            <Input label="Insurance/Policy Number" {...register('insurance_number')} />
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">Medical Notes</label>
              <textarea {...register('notes')} rows={3} placeholder="Any additional information..." className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none transition-all" />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" loading={saving}><Save className="h-4 w-4" /> Save Medical Profile</Button>
        </div>
      </form>
    </div>
  );
}
