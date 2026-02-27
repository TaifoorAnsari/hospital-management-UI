import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { User, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PatientProfile() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', gender: user?.gender || '', bloodGroup: user?.bloodGroup || '' });

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-800">My Profile</h1>
        <p className="text-slate-500 text-sm mt-1">Manage your personal information</p>
      </div>

      <div className="card">
        <div className="flex items-center gap-5 mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-3xl">
            {user?.name?.[0]}
          </div>
          <div>
            <h2 className="font-display font-bold text-xl text-slate-800">{user?.name}</h2>
            <p className="text-slate-500 text-sm">{user?.email}</p>
            <span className="badge-blue mt-1">Patient</span>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          {[
            { label: 'Full Name', key: 'name', type: 'text' },
            { label: 'Phone', key: 'phone', type: 'tel' },
            { label: 'Gender', key: 'gender', type: 'select', opts: ['Male','Female','Other'] },
            { label: 'Blood Group', key: 'bloodGroup', type: 'select', opts: ['A+','A-','B+','B-','AB+','AB-','O+','O-'] },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{f.label}</label>
              {f.type === 'select' ? (
                <select value={form[f.key]} onChange={e => setForm({...form,[f.key]:e.target.value})} className="input-field">
                  {f.opts?.map(o => <option key={o}>{o}</option>)}
                </select>
              ) : (
                <input type={f.type} value={form[f.key]} onChange={e => setForm({...form,[f.key]:e.target.value})} className="input-field" />
              )}
            </div>
          ))}
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
            <input type="email" value={user?.email} disabled className="input-field opacity-60 cursor-not-allowed" />
          </div>
        </div>

        <button onClick={() => toast.success('Profile updated!')} className="btn-primary mt-6">Save Changes</button>
      </div>

      <div className="card">
        <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2"><Shield size={18} className="text-green-500" /> Account Security</h3>
        <div className="flex items-center justify-between py-3 border-b border-gray-100">
          <div>
            <p className="text-sm font-medium text-slate-700">Password</p>
            <p className="text-xs text-slate-400">Last changed: Never</p>
          </div>
          <button className="btn-secondary text-xs py-1.5">Change</button>
        </div>
        <div className="flex items-center justify-between py-3">
          <div>
            <p className="text-sm font-medium text-slate-700">Role</p>
            <p className="text-xs text-slate-400">Your access level</p>
          </div>
          <span className="badge-blue">{user?.role}</span>
        </div>
      </div>
    </div>
  );
}