import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import * as usersApi from '../api/users.api';
import { profileSchema } from '../utils/validators';
import { GENDERS } from '../utils/constants';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Avatar from '../components/ui/Avatar';
import Alert from '../components/ui/Alert';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { first_name: '', last_name: '', phone: '', date_of_birth: '', gender: '' },
  });

  useEffect(() => {
    if (user) {
      reset({
        first_name: user.first_name || '', last_name: user.last_name || '',
        phone: user.phone || '', date_of_birth: user.date_of_birth?.split('T')[0] || '', gender: user.gender || '',
      });
    }
  }, [user, reset]);

  const onSubmit = async (data) => {
    try {
      setSaving(true); setError('');
      const response = await usersApi.updateMe(data);
      updateUser(response.data);
      setSuccess('Profile updated successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Failed to update profile'); }
    finally { setSaving(false); }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn">
      <h1 className="text-3xl font-extrabold text-slate-800">Profile</h1>

      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
        <div className="p-6">
          <div className="flex items-center gap-5 mb-8 pb-6 border-b border-slate-100">
            <Avatar firstName={user?.first_name} lastName={user?.last_name} src={user?.avatar} size="xl" />
            <div>
              <h2 className="text-xl font-bold text-slate-800">{user?.first_name} {user?.last_name}</h2>
              <p className="text-sm text-slate-400">{user?.email}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="First name" error={errors.first_name?.message} {...register('first_name')} />
              <Input label="Last name" error={errors.last_name?.message} {...register('last_name')} />
            </div>
            <Input label="Phone number" type="tel" placeholder="+27 12 345 6789" {...register('phone')} />
            <Input label="Date of birth" type="date" {...register('date_of_birth')} />
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">Gender</label>
              <select {...register('gender')} className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all">
                <option value="">Select gender</option>
                {GENDERS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
              </select>
            </div>
            <div className="flex justify-end pt-4">
              <Button type="submit" loading={saving}><Save className="h-4 w-4" /> Save Changes</Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
