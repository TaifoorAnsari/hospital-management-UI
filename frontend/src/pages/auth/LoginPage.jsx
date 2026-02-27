import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import { Heart, Eye, EyeOff, LogIn } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'PATIENT') navigate('/patient/dashboard');
      else if (user.role === 'DOCTOR') navigate('/doctor/dashboard');
      else navigate('/receptionist/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts = [
    { role: 'Patient', email: 'patient@hospital.com', icon: '🧑‍💼' },
    { role: 'Doctor', email: 'arjun@hospital.com', icon: '👨‍⚕️' },
    { role: 'Receptionist', email: 'receptionist@hospital.com', icon: '🏥' },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 text-white p-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Heart className="w-5 h-5" />
          </div>
          <span className="font-display font-bold text-xl">MediQueue</span>
        </div>
        <div>
          <h1 className="font-display text-5xl font-bold leading-tight mb-6">
            Smart Hospital<br/>Queue Management
          </h1>
          <p className="text-blue-200 text-lg leading-relaxed">
            AI-powered appointment scheduling and real-time queue management for modern hospitals.
          </p>
          <div className="mt-10 grid grid-cols-2 gap-4">
            {['Real-time Queue Tracking', 'AI Wait Prediction', 'QR Check-in', 'Emergency Override'].map(f => (
              <div key={f} className="flex items-center gap-2 text-sm text-blue-100">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full flex-shrink-0"></div>
                {f}
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm text-blue-300">
          <span>🏥 City Medical Center</span>
          <span>•</span>
          <span>Trusted by 10,000+ patients</span>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md animate-fade-in">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-9 h-9 bg-medical-blue rounded-xl flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl text-slate-800">MediQueue</span>
          </div>

          <div className="card">
            <div className="mb-8">
              <h2 className="font-display text-2xl font-bold text-slate-800 mb-1">{t('welcome_back')}</h2>
              <p className="text-slate-500 text-sm">Sign in to continue to your dashboard</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('email')}</label>
                <input
                  type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="you@hospital.com" required className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('password')}</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'} value={password}
                    onChange={e => setPassword(e.target.value)} placeholder="••••••••"
                    required className="input-field pr-10"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
                {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  : <LogIn size={16} />}
                {t('sign_in')}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-5">
              {t('dont_have_account')}{' '}
              <Link to="/register" className="text-medical-blue font-medium hover:underline">{t('register')}</Link>
            </p>
          </div>

          {/* Demo Accounts */}
          <div className="mt-6">
            <p className="text-xs text-slate-400 text-center mb-3">Quick login with demo accounts (password: password123)</p>
            <div className="grid grid-cols-3 gap-2">
              {demoAccounts.map(acc => (
                <button key={acc.role} onClick={() => { setEmail(acc.email); setPassword('password123'); }}
                  className="text-center p-3 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all cursor-pointer group">
                  <div className="text-2xl mb-1">{acc.icon}</div>
                  <div className="text-xs font-medium text-slate-600 group-hover:text-medical-blue">{acc.role}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}