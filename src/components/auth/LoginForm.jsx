// LoginForm is now inlined directly into LoginPage.jsx for a more integrated design.
// This file is kept for backward compatibility.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '../../utils/validators';
import { useAuth } from '../../context/AuthContext';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Alert from '../ui/Alert';
import { Mail, Lock, Sparkles } from 'lucide-react';

export default function LoginForm() {
  const { login } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data) => {
    try { setError(''); setLoading(true); await login(data); }
    catch (err) { setError(err.response?.data?.message || 'Invalid email or password'); }
    finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Welcome back</h2>
        <p className="text-sm text-slate-500 mt-1.5">Sign in to your account</p>
      </div>
      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
      <Input label="Email" type="email" placeholder="you@example.com" icon={Mail} error={errors.email?.message} {...register('email')} />
      <Input label="Password" type="password" placeholder="Enter your password" icon={Lock} error={errors.password?.message} {...register('password')} />
      <Button type="submit" loading={loading} className="w-full" size="lg"><Sparkles className="h-4 w-4" /> Sign in</Button>
      <p className="text-center text-sm text-slate-500">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="text-blue-600 font-semibold hover:text-blue-700">Sign up</Link>
      </p>
    </form>
  );
}
