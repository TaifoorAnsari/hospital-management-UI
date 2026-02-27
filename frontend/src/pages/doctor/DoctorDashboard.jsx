import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import StatsCard from '../../components/common/StatsCard';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [queue, setQueue] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    if (!user?.doctorId) return;
    Promise.all([
      api.get(`/appointments/doctor/${user.doctorId}?date=${today}`),
      api.get('/appointments/stats'),
    ]).then(([qRes, sRes]) => {
      setQueue(qRes.data);
      setStats(sRes.data);
    }).finally(() => setLoading(false));
  }, [user]);

  const handleComplete = async (id) => {
    try {
      await api.post(`/appointments/${id}/complete`);
      toast.success('Consultation marked complete');
      const r = await api.get(`/appointments/doctor/${user.doctorId}?date=${today}`);
      setQueue(r.data);
    } catch { toast.error('Failed to update'); }
  };

  const handleEmergency = async (id) => {
    try {
      await api.post(`/appointments/${id}/emergency`);
      toast.success('Emergency override activated');
      const r = await api.get(`/appointments/doctor/${user.doctorId}?date=${today}`);
      setQueue(r.data);
    } catch { toast.error('Failed'); }
  };

  const arrived = queue.filter(a => a.status === 'ARRIVED');
  const nextPatient = arrived[0];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Today" value={queue.length} icon="📋" color="blue" />
        <StatsCard title="Arrived" value={queue.filter(a => a.status === 'ARRIVED').length} icon="✅" color="green" />
        <StatsCard title="Completed" value={stats.totalCompleted} icon="☑️" color="purple" />
        <StatsCard title="Emergency" value={queue.filter(a => a.isEmergency).length} icon="🚨" color="red" />
      </div>

      {/* Next Patient */}
      {nextPatient && (
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-6 text-white">
          <p className="text-emerald-100 text-sm mb-1">Next Patient</p>
          <h2 className="font-display text-2xl font-bold mb-4">{nextPatient.patientName}</h2>
          <div className="flex flex-wrap gap-4 text-sm">
            <span className="bg-white/20 rounded-lg px-3 py-1">⏰ {nextPatient.timeSlot}</span>
            <span className="bg-white/20 rounded-lg px-3 py-1">Queue #{nextPatient.queuePosition}</span>
            {nextPatient.isEmergency && <span className="bg-red-400/50 rounded-lg px-3 py-1">🚨 Emergency</span>}
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => handleComplete(nextPatient.id)} className="bg-white text-emerald-700 font-semibold px-5 py-2 rounded-xl hover:bg-emerald-50 transition-colors text-sm">
              ✓ Complete Consultation
            </button>
            {!nextPatient.isEmergency && (
              <button onClick={() => handleEmergency(nextPatient.id)} className="bg-white/20 text-white font-semibold px-5 py-2 rounded-xl hover:bg-white/30 transition-colors text-sm">
                🚨 Mark Emergency
              </button>
            )}
          </div>
        </div>
      )}

      {/* Today's Queue */}
      <div className="card">
        <h3 className="font-display font-bold text-slate-800 mb-4">Today's Patient List</h3>
        {loading ? (
          <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />)}</div>
        ) : queue.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <div className="text-4xl mb-3">👥</div>
            <p>No appointments today</p>
          </div>
        ) : (
          <div className="space-y-2">
            {queue.sort((a,b) => (a.queuePosition||0) - (b.queuePosition||0)).map(apt => (
              <div key={apt.id} className={`flex items-center gap-4 p-3 rounded-xl border transition-all ${
                apt.isEmergency ? 'border-red-200 bg-red-50' :
                apt.status === 'ARRIVED' ? 'border-green-200 bg-green-50' :
                apt.status === 'COMPLETED' ? 'border-gray-100 bg-gray-50 opacity-60' :
                'border-gray-100 bg-white'
              }`}>
                <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-sm font-bold text-blue-700">
                  {apt.queuePosition}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-slate-800">{apt.patientName}</span>
                    {apt.isEmergency && <span className="badge-red text-xs">Emergency</span>}
                  </div>
                  <span className="text-xs text-slate-400">{apt.timeSlot} • {apt.predictedWaitingMinutes}m wait</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    apt.status === 'ARRIVED' ? 'bg-green-100 text-green-700' :
                    apt.status === 'COMPLETED' ? 'bg-gray-100 text-gray-500' :
                    'bg-blue-100 text-blue-700'
                  }`}>{apt.status}</span>
                  {apt.status === 'ARRIVED' && (
                    <button onClick={() => handleComplete(apt.id)} className="text-xs bg-green-500 text-white px-2 py-1 rounded-lg hover:bg-green-600">Done</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}