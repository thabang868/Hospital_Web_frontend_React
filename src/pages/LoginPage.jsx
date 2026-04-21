import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Heart, Mail, Lock, User, Stethoscope, ShieldAlert, Users, MapPin, Pill, Sparkles, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { loginSchema, registerSchema } from '../utils/validators';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/ui/Alert';

export default function LoginPage() {
  const { login, register: registerUser } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const loginForm = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { first_name: '', last_name: '', email: '', password: '', confirm_password: '' },
  });

  const form = isLogin ? loginForm : registerForm;

  const onLogin = async (data) => {
    try {
      setError('');
      setLoading(true);
      await login(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const onRegister = async (data) => {
    try {
      setError('');
      setLoading(true);
      const { confirm_password, ...userData } = data;
      await registerUser(userData);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: Stethoscope, label: 'AI Symptom Checker', desc: 'Get instant AI-powered health assessments' },
    { icon: MapPin, label: 'Find Healthcare', desc: 'Locate nearby hospitals, clinics & pharmacies' },
    { icon: Pill, label: 'Medication Tracking', desc: 'Never miss a dose with smart reminders' },
    { icon: Users, label: 'Family Health', desc: 'Manage health profiles for your whole family' },
    { icon: ShieldAlert, label: 'Emergency SOS', desc: 'One-tap emergency alerts with live location' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-white/5 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-blue-400/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/3 w-[300px] h-[300px] bg-purple-400/5 rounded-full blur-3xl" />

        {/* Floating icons */}
        <div className="hidden lg:block">
          <Heart className="absolute top-[15%] right-[15%] h-8 w-8 text-white/10 animate-float" />
          <Stethoscope className="absolute top-[60%] right-[10%] h-10 w-10 text-white/[0.07] animate-float stagger-2" />
          <ShieldAlert className="absolute bottom-[20%] left-[8%] h-8 w-8 text-white/[0.08] animate-float stagger-3" />
          <Pill className="absolute top-[25%] left-[12%] h-6 w-6 text-white/[0.06] animate-float stagger-4" />
          <MapPin className="absolute bottom-[35%] right-[25%] h-7 w-7 text-white/[0.07] animate-float stagger-5" />
        </div>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col lg:flex-row items-center justify-center px-4 py-8 gap-12 lg:gap-20 max-w-7xl mx-auto">
        {/* Left side - Branding & Features */}
        <div className="flex-1 max-w-lg text-center lg:text-left">
          <div className="flex items-center justify-center lg:justify-start gap-3 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-xl">
              <Heart className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-white">HealthNav</h1>
              <p className="text-xs font-medium text-blue-200/70 tracking-wider uppercase">Smart Healthcare Navigator</p>
            </div>
          </div>

          <h2 className="text-4xl lg:text-5xl font-extrabold text-white leading-tight mb-4">
            Your Health Journey,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-purple-200">
              Simplified
            </span>
          </h2>
          <p className="text-blue-100/70 text-lg mb-10 max-w-md mx-auto lg:mx-0">
            AI-powered healthcare navigation for you and your family. Know what to do before it becomes an emergency.
          </p>

          <div className="space-y-4 hidden md:block">
            {features.map(({ icon: Icon, label, desc }, i) => (
              <div key={label} className="flex items-center gap-4 animate-slideIn" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
                  <Icon className="h-5 w-5 text-blue-200" />
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{label}</p>
                  <p className="text-blue-200/50 text-xs">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right side - Auth form */}
        <div className="w-full max-w-md">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl shadow-black/20 p-8 animate-slideUp">
            {/* Tab switcher */}
            <div className="flex bg-slate-100 rounded-xl p-1 mb-8">
              <button
                onClick={() => { setIsLogin(true); setError(''); }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 ${
                  isLogin
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => { setIsLogin(false); setError(''); }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 ${
                  !isLogin
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div className="mb-6">
                <Alert variant="error" onClose={() => setError('')}>{error}</Alert>
              </div>
            )}

            {/* Login Form */}
            {isLogin ? (
              <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-5">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-slate-800">Welcome back</h3>
                  <p className="text-sm text-slate-500 mt-1">Sign in to access your health dashboard</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1.5">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      placeholder="you@example.com"
                      {...loginForm.register('email')}
                      className="w-full pl-10 pr-4 h-12 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                  </div>
                  {loginForm.formState.errors.email && (
                    <p className="text-red-500 text-xs mt-1">{loginForm.formState.errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1.5">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      {...loginForm.register('password')}
                      className="w-full pl-10 pr-12 h-12 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {loginForm.formState.errors.password && (
                    <p className="text-red-500 text-xs mt-1">{loginForm.formState.errors.password.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:scale-[1.02] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {loading ? (
                    <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>Sign In <ArrowRight className="h-4 w-4" /></>
                  )}
                </button>
              </form>
            ) : (
              /* Register Form */
              <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
                <div className="text-center mb-4">
                  <h3 className="text-xl font-bold text-slate-800">Create your account</h3>
                  <p className="text-sm text-slate-500 mt-1">Start your health journey today</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">First name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="First"
                        {...registerForm.register('first_name')}
                        className="w-full pl-9 pr-3 h-11 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                      />
                    </div>
                    {registerForm.formState.errors.first_name && (
                      <p className="text-red-500 text-xs mt-1">{registerForm.formState.errors.first_name.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">Last name</label>
                    <input
                      type="text"
                      placeholder="Last"
                      {...registerForm.register('last_name')}
                      className="w-full px-3 h-11 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                    {registerForm.formState.errors.last_name && (
                      <p className="text-red-500 text-xs mt-1">{registerForm.formState.errors.last_name.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      placeholder="you@example.com"
                      {...registerForm.register('email')}
                      className="w-full pl-10 pr-4 h-11 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                  </div>
                  {registerForm.formState.errors.email && (
                    <p className="text-red-500 text-xs mt-1">{registerForm.formState.errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Min 8 chars, 1 uppercase, 1 number"
                      {...registerForm.register('password')}
                      className="w-full pl-10 pr-12 h-11 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {registerForm.formState.errors.password && (
                    <p className="text-red-500 text-xs mt-1">{registerForm.formState.errors.password.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">Confirm password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="password"
                      placeholder="Confirm your password"
                      {...registerForm.register('confirm_password')}
                      className="w-full pl-10 pr-4 h-11 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                  </div>
                  {registerForm.formState.errors.confirm_password && (
                    <p className="text-red-500 text-xs mt-1">{registerForm.formState.errors.confirm_password.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:scale-[1.02] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {loading ? (
                    <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>Create Account <Sparkles className="h-4 w-4" /></>
                  )}
                </button>
              </form>
            )}

            <p className="text-center text-xs text-slate-400 mt-6">
              By continuing, you agree to our Terms of Service and Privacy Policy
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
