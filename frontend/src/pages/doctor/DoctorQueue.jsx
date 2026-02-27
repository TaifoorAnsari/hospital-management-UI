import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { useWebSocket } from '../../hooks/useWebSocket';

export default function DoctorQueue() {
  const { user } = useAuth();
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const today = format(new Date(), 'yyyy-MM-dd');

  const fetchQueue = () => {
    if (!user?.doctorId) return;
    api.get(`/appointments/doctor/${user.doctorId}/queue?date=${today}`)
      .then(r => setQueue(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchQueue(); }, [user]);

  useWebSocket(user?.doctorId ? `/topic/queue/${user.doctorId}` : null, (data) => {
    setQueue(data);
    toast('Queue updated in real-time', { icon: '🔄' });
  });

  const handleComplete = async (id) => {
    await api.post(`/appointments/${id}/complete`);
    toast.success('Marked as complete');
    fetchQueue();
  };

  const handleEmergency = async (id) => {
    await api.post(`/appointments/${id}/emergency`);
    toast.success('Emergency override done');
    fetchQueue();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-800">Live Patient Queue</h1>
        <p className="text-slate-500 text-sm mt-1 flex items-center gap-1">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse-soft inline-block"></span>
          Real-time queue — auto-updates when changes occur
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3,4].map(i => <div key={i} className="card h-20 animate-pulse bg-gray-100" />)}</div>
      ) : queue.length === 0 ? (
        <div className="card text-center py-16">
          <div className="text-5xl mb-4">👥</div>
          <p className="text-slate-500 font-medium">Queue is empty for today</p>
        </div>
      ) : (
        <div className="space-y-3">
          {queue.map((apt, i) => (
            <div key={apt.id} className={`card border-l-4 ${
              apt.isEmergency ? 'border-red-500 bg-red-50' :
              apt.status === 'ARRIVED' ? 'border-green-500 bg-green-50' :
              apt.status === 'IN_CONSULTATION' ? 'border-orange-500 bg-orange-50' :
              'border-blue-300'
            } transition-all`}>
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg ${
                  apt.isEmergency ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                }`}>
                  {i === 0 ? '▶' : apt.queuePosition}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-semibold text-slate-800">{apt.patientName}</span>
                    {apt.isEmergency && <span className="badge-red">🚨 Emergency</span>}
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      apt.status === 'ARRIVED' ? 'bg-green-100 text-green-700' :
                      apt.status === 'COMPLETED' ? 'bg-gray-100 text-gray-500' : 'bg-blue-100 text-blue-700'
                    }`}>{apt.status}</span>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                    <span>📞 {apt.patientPhone || 'N/A'}</span>
                    <span>⏰ Slot: {apt.timeSlot}</span>
                    <span>⏳ Est. Wait: {apt.predictedWaitingMinutes}m</span>
                    {apt.notes && <span>📝 {apt.notes}</span>}
                  </div>
                </div>
                <div className="flex flex-col gap-2 items-end">
                  {apt.status === 'ARRIVED' && (
                    <button onClick={() => handleComplete(apt.id)}
                      className="text-xs bg-green-500 text-white px-3 py-1.5 rounded-lg hover:bg-green-600 font-medium">
                      ✓ Complete
                    </button>
                  )}
                  {!apt.isEmergency && apt.status !== 'COMPLETED' && (
                    <button onClick={() => handleEmergency(apt.id)}
                      className="text-xs bg-red-100 text-red-700 px-3 py-1.5 rounded-lg hover:bg-red-200 font-medium">
                      🚨 Emergency
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}