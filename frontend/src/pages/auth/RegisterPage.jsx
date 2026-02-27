import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import { Heart, UserPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', gender: 'Male', bloodGroup: '', role: 'PATIENT' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created successfully! Please login.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-green-50 p-4">
      <div className="w-full max-w-lg animate-fade-in">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 bg-medical-blue rounded-xl flex items-center justify-center">
            <Heart className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-2xl text-slate-800">MediQueue</span>
        </div>

        <div className="card">
          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold text-slate-800 mb-1">{t('create_account')}</h2>
            <p className="text-slate-500 text-sm">Join our hospital management system</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('name')}</label>
                <input name="name" value={form.name} onChange={handleChange} placeholder="John Doe" required className="input-field" />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('email')}</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="john@email.com" required className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('password')}</label>
                <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="••••••••" required minLength={6} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('phone')}</label>
                <input name="phone" value={form.phone} onChange={handleChange} placeholder="9876543210" className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Gender</label>
                <select name="gender" value={form.gender} onChange={handleChange} className="input-field">
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Blood Group</label>
                <select name="bloodGroup" value={form.bloodGroup} onChange={handleChange} className="input-field">
                  <option value="">Select...</option>
                  {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                : <UserPlus size={16} />}
              {t('sign_up')}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-5">
            {t('have_account')}{' '}
            <Link to="/login" className="text-medical-blue font-medium hover:underline">{t('login')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}