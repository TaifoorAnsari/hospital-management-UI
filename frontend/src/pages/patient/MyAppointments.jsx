import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { AlertTriangle, Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const statusColors = {
  BOOKED: 'bg-blue-100 text-blue-700',
  ARRIVED: 'bg-yellow-100 text-yellow-700',
  IN_CONSULTATION: 'bg-orange-100 text-orange-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-gray-100 text-gray-500',
};

export default function MyAppointments() {
  const { t } = useTranslation();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [selectedQr, setSelectedQr] = useState(null);

  const fetchAppointments = () => {
    api.get('/appointments/my').then(r => setAppointments(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAppointments(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await api.post(`/appointments/${id}/cancel`);
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch { toast.error('Failed to cancel'); }
  };

  const upcoming = appointments.filter(a => ['BOOKED', 'ARRIVED'].includes(a.status));
  const past = appointments.filter(a => ['COMPLETED', 'CANCELLED'].includes(a.status));
  const displayed = activeTab === 'upcoming' ? upcoming : past;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800">{t('my_appointments')}</h1>
          <p className="text-slate-500 text-sm mt-1">Manage and track all your appointments</p>
        </div>
      </div>

      <div className="flex border-b border-gray-200 gap-1">
        {['upcoming', 'past'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-5 py-3 text-sm font-medium capitalize border-b-2 transition-colors ${
              activeTab === tab ? 'border-medical-blue text-medical-blue' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}>
            {tab} ({tab === 'upcoming' ? upcoming.length : past.length})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="card h-32 animate-pulse bg-gray-100"></div>)}
        </div>
      ) : displayed.length === 0 ? (
        <div className="card text-center py-16">
          <div className="text-5xl mb-4">📋</div>
          <p className="text-slate-500 font-medium">No {activeTab} appointments</p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayed.map(apt => (
            <div key={apt.id} className={`card border ${apt.isEmergency ? 'border-red-200' : 'border-gray-100'} hover:shadow-card-hover transition-shadow`}>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center font-bold text-blue-700 text-xl flex-shrink-0">
                    {apt.doctorName?.[3] || '👨'}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-semibold text-slate-800">Dr. {apt.doctorName}</span>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColors[apt.status] || 'bg-gray-100'}`}>
                        {apt.status}
                      </span>
                      {apt.isEmergency && <span className="badge-red">🚨 Emergency</span>}
                    </div>
                    <p className="text-sm text-slate-500">{apt.specialization}</p>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-400">
                      <span>📅 {apt.appointmentDate}</span>
                      <span>⏰ {apt.timeSlot}</span>
                      {apt.queuePosition && <span className="text-blue-600 font-medium">Queue #{apt.queuePosition}</span>}
                    </div>
                  </div>
                </div>

                {/* Waiting Info */}
                {['BOOKED','ARRIVED'].includes(apt.status) && (
                  <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                    {apt.predictedWaitingMinutes != null && (
                      <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-2 text-center">
                        <div className="text-xs text-slate-500 flex items-center gap-1"><Clock size={10} /> Est. Wait</div>
                        <div className="font-bold text-green-600 text-lg">{apt.predictedWaitingMinutes}m</div>
                      </div>
                    )}
                    <div className="flex flex-col gap-2">
                      <button onClick={() => setSelectedQr(apt)} className="btn-secondary text-xs py-1.5">
                        📱 Show QR
                      </button>
                      {apt.status === 'BOOKED' && (
                        <button onClick={() => handleCancel(apt.id)} className="text-xs text-red-500 hover:text-red-700 font-medium py-1">
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
              {apt.notes && <p className="mt-3 text-sm text-slate-400 border-t border-gray-100 pt-3">📝 {apt.notes}</p>}
            </div>
          ))}
        </div>
      )}

      {/* QR Modal */}
      {selectedQr && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setSelectedQr(null)}>
          <div className="bg-white rounded-2xl p-6 text-center max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <h3 className="font-display font-bold text-slate-800 mb-1">Your Check-in QR Code</h3>
            <p className="text-sm text-slate-500 mb-4">Show at hospital entrance to check in</p>
            {selectedQr.qrCode && <img src={selectedQr.qrCode} alt="QR" className="w-48 h-48 mx-auto border-4 border-blue-100 rounded-2xl mb-4" />}
            <p className="text-xs text-slate-400 mb-4">Token: {selectedQr.token}</p>
            <button onClick={() => setSelectedQr(null)} className="btn-primary w-full">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}