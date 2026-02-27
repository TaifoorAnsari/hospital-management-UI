import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../../components/common/sidebar';
import LanguageToggle from '../../components/common/LanguageToggle';
import { Menu, X, Bell } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const links = [
  { path: '/patient/dashboard', icon: '🏠', label: 'Dashboard' },
  { path: '/patient/book', icon: '📅', label: 'Book Appointment' },
  { path: '/patient/appointments', icon: '📋', label: 'My Appointments' },
  { path: '/patient/about', icon: '🏥', label: 'About Hospital' },
  { path: '/patient/profile', icon: '👤', label: 'Profile' },
];

export default function PatientLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { t } = useTranslation();

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex w-64 flex-shrink-0 border-r border-gray-100 bg-white flex-col">
        <Sidebar links={links} role="PATIENT" />
      </div>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 bg-white shadow-xl">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 text-white z-10">
              <X size={20} />
            </button>
            <Sidebar links={links} role="PATIENT" />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="lg:hidden" onClick={() => setSidebarOpen(true)}>
              <Menu size={20} className="text-slate-600" />
            </button>
            <h1 className="font-display font-bold text-slate-800 text-lg">{t('patient_dashboard')}</h1>
          </div>
          <div className="flex items-center gap-3">
            <LanguageToggle />
            <button className="relative w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center hover:bg-blue-50 transition-colors">
              <Bell size={16} className="text-slate-600" />
              <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </div>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}