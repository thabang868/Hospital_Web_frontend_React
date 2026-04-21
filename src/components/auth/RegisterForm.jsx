// RegisterForm is now inlined directly into RegisterPage.jsx for a more integrated design.
// This file is kept for backward compatibility.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '../../utils/validators';
import { useAuth } from '../../context/AuthContext';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Alert from '../ui/Alert';
import { Mail, Lock, User, UserPlus } from 'lucide-react';

export default function RegisterForm() {
  const { register: registerUser } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { first_name: '', last_name: '', email: '', password: '', confirm_password: '' },
  });

  const onSubmit = async (data) => {
    try { setError(''); setLoading(true); const { confirm_password, ...userData } = data; await registerUser(userData); }
    catch (err) { setError(err.response?.data?.message || 'Registration failed.'); }
    finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Create account</h2>
        <p className="text-sm text-slate-500 mt-1.5">Join HealthNav today</p>
      </div>
      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
      <div className="grid grid-cols-2 gap-3">
        <Input label="First name" placeholder="John" icon={User} error={errors.first_name?.message} {...register('first_name')} />
        <Input label="Last name" placeholder="Doe" error={errors.last_name?.message} {...register('last_name')} />
      </div>
      <Input label="Email" type="email" placeholder="you@example.com" icon={Mail} error={errors.email?.message} {...register('email')} />
      <Input label="Password" type="password" placeholder="Min. 8 characters" icon={Lock} error={errors.password?.message} {...register('password')} />
      <Input label="Confirm password" type="password" placeholder="Repeat password" icon={Lock} error={errors.confirm_password?.message} {...register('confirm_password')} />
      <Button type="submit" loading={loading} className="w-full" size="lg"><UserPlus className="h-4 w-4" /> Create account</Button>
      <p className="text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="text-blue-600 font-semibold hover:text-blue-700">Sign in</Link>
      </p>
    </form>
  );
}
