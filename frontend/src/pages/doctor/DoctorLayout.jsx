import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../../components/common/sidebar';
import LanguageToggle from '../../components/common/LanguageToggle';
import { Menu, X, Bell } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const links = [
  { path: '/doctor/dashboard', icon: '🏠', label: 'Dashboard' },
  { path: '/doctor/queue', icon: '👥', label: 'Patient Queue' },
  { path: '/doctor/appointments', icon: '📋', label: 'Appointments' },
];

export default function DoctorLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { t } = useTranslation();

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <div className="hidden lg:flex w-64 flex-shrink-0 border-r border-gray-100 bg-white flex-col">
        <Sidebar links={links} role="DOCTOR" />
      </div>
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 bg-white shadow-xl">
            <Sidebar links={links} role="DOCTOR" />
          </div>
        </div>
      )}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="lg:hidden" onClick={() => setSidebarOpen(true)}>
              <Menu size={20} className="text-slate-600" />
            </button>
            <h1 className="font-display font-bold text-slate-800 text-lg">{t('doctor_dashboard')}</h1>
          </div>
          <div className="flex items-center gap-3">
            <LanguageToggle />
            <button className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center">
              <Bell size={16} className="text-slate-600" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}