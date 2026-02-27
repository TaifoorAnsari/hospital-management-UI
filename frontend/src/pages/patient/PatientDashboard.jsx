import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../utils/api';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { AlertCircle, Clock, Calendar, CheckCircle, QrCode } from 'lucide-react';

const statusBadge = (status, isEmergency) => {
  const base = 'text-xs font-medium px-2.5 py-1 rounded-full';
  if (isEmergency) return <span className={`${base} bg-red-100 text-red-700`}>🚨 Emergency</span>;
  const map = {
    BOOKED: 'badge-blue',
    ARRIVED: 'badge-yellow',
    IN_CONSULTATION: 'badge-orange',
    COMPLETED: 'badge-green',
    CANCELLED: 'bg-gray-100 text-gray-500',
  };
  const labels = { BOOKED: '📅 Booked', ARRIVED: '✅ Arrived', IN_CONSULTATION: '⚕️ In Consultation', COMPLETED: '✓ Completed', CANCELLED: '✗ Cancelled' };
  return <span className={`${base} ${map[status] || 'badge-blue'}`}>{labels[status] || status}</span>;
};

export default function PatientDashboard() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/appointments/my').then(r => setAppointments(r.data)).finally(() => setLoading(false));
  }, []);

  const upcoming = appointments.filter(a => ['BOOKED', 'ARRIVED'].includes(a.status));
  const recent = appointments.slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-blue-200 text-sm mb-1">Good {new Date().getHours() < 12 ? 'Morning' : 'Afternoon'}</p>
            <h2 className="font-display text-2xl font-bold">{user?.name} 👋</h2>
            <p className="text-blue-200 text-sm mt-1">Stay healthy. Your next visit is just a click away.</p>
          </div>
          <div className="hidden sm:flex flex-col items-end text-right">
            <div className="text-3xl mb-1">🏥</div>
            <div className="text-blue-200 text-xs">{format(new Date(), 'EEEE, MMM d')}</div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          {[
            { label: 'Total', value: appointments.length, icon: '📋' },
            { label: 'Upcoming', value: upcoming.length, icon: '📅' },
            { label: 'Completed', value: appointments.filter(a => a.status === 'COMPLETED').length, icon: '✅' },
            { label: 'Cancelled', value: appointments.filter(a => a.status === 'CANCELLED').length, icon: '❌' },
          ].map(s => (
            <div key={s.label} className="bg-white/15 rounded-xl p-3 text-center">
              <div className="text-xl">{s.icon}</div>
              <div className="font-bold text-lg">{s.value}</div>
              <div className="text-blue-200 text-xs">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { to: '/patient/book', icon: '📅', label: t('book_appointment'), color: 'bg-blue-50 border-blue-100 hover:border-blue-300' },
          { to: '/patient/appointments', icon: '📋', label: t('my_appointments'), color: 'bg-green-50 border-green-100 hover:border-green-300' },
          { to: '/patient/about', icon: '🏥', label: t('about'), color: 'bg-purple-50 border-purple-100 hover:border-purple-300' },
          { to: '/patient/profile', icon: '👤', label: t('profile'), color: 'bg-orange-50 border-orange-100 hover:border-orange-300' },
        ].map(a => (
          <Link key={a.to} to={a.to} className={`${a.color} border rounded-2xl p-4 text-center hover:shadow-card transition-all`}>
            <div className="text-3xl mb-2">{a.icon}</div>
            <div className="text-sm font-medium text-slate-700">{a.label}</div>
          </Link>
        ))}
      </div>

      {/* Upcoming Appointments */}
      {upcoming.length > 0 && (
        <div className="card">
          <h3 className="font-display font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Clock size={18} className="text-medical-blue" /> Active Appointments
          </h3>
          <div className="space-y-3">
            {upcoming.map(apt => (
              <div key={apt.id} className={`rounded-xl p-4 border ${apt.isEmergency ? 'border-red-200 bg-red-50' : 'border-blue-100 bg-blue-50'}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-slate-800">Dr. {apt.doctorName}</span>
                      {statusBadge(apt.status, apt.isEmergency)}
                    </div>
                    <p className="text-sm text-slate-500">{apt.specialization} • {apt.timeSlot} on {apt.appointmentDate}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {apt.queuePosition && (
                      <div className="text-center bg-white rounded-xl px-3 py-2 border border-blue-200">
                        <div className="text-xs text-slate-500">Queue</div>
                        <div className="font-bold text-medical-blue">#{apt.queuePosition}</div>
                      </div>
                    )}
                    {apt.predictedWaitingMinutes != null && (
                      <div className="text-center bg-white rounded-xl px-3 py-2 border border-green-200">
                        <div className="text-xs text-slate-500">Wait</div>
                        <div className="font-bold text-green-600">{apt.predictedWaitingMinutes}m</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Appointments */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-bold text-slate-800">Recent Appointments</h3>
          <Link to="/patient/appointments" className="text-sm text-medical-blue hover:underline font-medium">View all</Link>
        </div>
        {loading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse"></div>)}
          </div>
        ) : recent.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <div className="text-4xl mb-3">📅</div>
            <p className="font-medium">No appointments yet</p>
            <p className="text-sm mt-1">Book your first appointment with one of our specialists</p>
            <Link to="/patient/book" className="btn-primary inline-flex mt-4 text-sm">Book Now</Link>
          </div>
        ) : (
          <div className="space-y-2">
            {recent.map(apt => (
              <div key={apt.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center font-bold text-blue-700">
                    {apt.doctorName?.[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">Dr. {apt.doctorName}</p>
                    <p className="text-xs text-slate-400">{apt.appointmentDate} • {apt.timeSlot}</p>
                  </div>
                </div>
                {statusBadge(apt.status, apt.isEmergency)}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}