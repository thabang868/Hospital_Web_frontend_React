import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Heart, Mail, Lock, UserPlus, User } from 'lucide-react';
import { registerSchema } from '../utils/validators';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { first_name: '', last_name: '', email: '', password: '', confirm_password: '' },
  });

  const onSubmit = async (data) => {
    try {
      setError('');
      setSuccess('');
      setLoading(true);
      const { confirm_password, ...userData } = data;
      await registerUser(userData);
      setSuccess('Account created successfully! Redirecting to sign in...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-700 p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-1/4 -right-20 w-80 h-80 bg-white/5 rounded-full blur-xl" />
        <div className="absolute bottom-1/4 -left-20 w-60 h-60 bg-white/5 rounded-full blur-xl" />
        <div className="absolute top-40 right-24 animate-float opacity-20">
          <Heart className="h-16 w-16 text-white" />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Heart className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">HealthNav</span>
          </div>
          <h1 className="text-5xl font-extrabold text-white leading-tight mb-6">
            Your Health,<br />
            Your Family,<br />
            <span className="text-blue-200">Our Priority</span>
          </h1>
          <p className="text-blue-100/80 text-lg max-w-md leading-relaxed">
            Join HealthNav and take control of your family&apos;s health journey with AI-powered insights and real-time emergency response.
          </p>
        </div>

        <div className="relative z-10">
          <p className="text-blue-200/50 text-sm">Free to get started. No credit card required.</p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-gradient-to-br from-slate-50 to-blue-50/30">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-10">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Heart className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">HealthNav</span>
          </div>

          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800">Create your account</h2>
                <p className="text-sm text-slate-500 mt-1.5">Join HealthNav today</p>
              </div>

              {error && (
                <Alert variant="error" onClose={() => setError('')}>
                  {error}
                </Alert>
              )}

              {success && (
                <Alert variant="success">
                  {success}
                </Alert>
              )}

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="First name"
                  placeholder="John"
                  icon={User}
                  error={errors.first_name?.message}
                  {...register('first_name')}
                />
                <Input
                  label="Last name"
                  placeholder="Doe"
                  error={errors.last_name?.message}
                  {...register('last_name')}
                />
              </div>

              <Input
                label="Email address"
                type="email"
                placeholder="you@example.com"
                icon={Mail}
                error={errors.email?.message}
                {...register('email')}
              />

              <Input
                label="Password"
                type="password"
                placeholder="Min. 8 characters"
                icon={Lock}
                error={errors.password?.message}
                {...register('password')}
              />

              <Input
                label="Confirm password"
                type="password"
                placeholder="Repeat your password"
                icon={Lock}
                error={errors.confirm_password?.message}
                {...register('confirm_password')}
              />

              <Button type="submit" loading={loading} className="w-full" size="lg">
                <UserPlus className="h-4 w-4" />
                Create account
              </Button>

              <p className="text-center text-sm text-slate-500 pt-2">
                Already have an account?{' '}
                <Link to="/login" className="text-blue-600 font-semibold hover:text-blue-700 transition-colors">
                  Sign in
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
