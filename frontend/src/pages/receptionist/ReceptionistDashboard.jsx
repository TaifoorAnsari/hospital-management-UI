import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import StatsCard from '../../components/common/StatsCard';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { AlertTriangle } from 'lucide-react';

export default function ReceptionistDashboard() {
  const [stats, setStats] = useState({});
  const [doctors, setDoctors] = useState([]);
  const [doctorQueues, setDoctorQueues] = useState({});
  const [loading, setLoading] = useState(true);
  const today = format(new Date(), 'yyyy-MM-dd');

  const fetchData = async () => {
    try {
      const [statsRes, doctorsRes] = await Promise.all([
        api.get('/appointments/stats'),
        api.get('/doctors'),
      ]);
      setStats(statsRes.data);
      setDoctors(doctorsRes.data);

      // Fetch queue for each doctor
      const queues = {};
      await Promise.all(doctorsRes.data.map(async (doc) => {
        try {
          const r = await api.get(`/appointments/doctor/${doc.id}/queue?date=${today}`);
          queues[doc.id] = r.data;
        } catch { queues[doc.id] = []; }
      }));
      setDoctorQueues(queues);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  const handleEmergency = async (id, doctorId) => {
    try {
      await api.post(`/appointments/${id}/emergency`);
      toast.success('Emergency override activated');
      fetchData();
    } catch { toast.error('Failed'); }
  };

  const handleComplete = async (id) => {
    try {
      await api.post(`/appointments/${id}/complete`);
      toast.success('Marked complete');
      fetchData();
    } catch { toast.error('Failed'); }
  };

  const totalWaiting = Object.values(doctorQueues).reduce((s, q) => s + q.length, 0);
  const emergencyCount = stats.emergencyCases || 0;
  const isOverloaded = totalWaiting > 20 || emergencyCount > 3;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Overload Alert */}
      {isOverloaded && (
        <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle size={20} className="text-orange-500 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-semibold text-orange-700">⚠️ Overload Detected</p>
            <p className="text-orange-600 text-sm">High patient load today. Consider limiting new bookings or redirecting patients.</p>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Booked" value={stats.totalBooked} icon="📋" color="blue" subtitle="Today" />
        <StatsCard title="Arrived" value={stats.totalArrived} icon="✅" color="green" subtitle="At hospital" />
        <StatsCard title="Completed" value={stats.totalCompleted} icon="☑️" color="purple" subtitle="Done today" />
        <StatsCard title="Emergencies" value={stats.emergencyCases} icon="🚨" color="red" subtitle="Active" />
      </div>

      {/* Doctor Queue Cards */}
      <div>
        <h2 className="font-display font-bold text-slate-800 text-xl mb-4">Live Queue per Doctor</h2>
        <div className="grid lg:grid-cols-2 gap-4">
          {doctors.map(doc => {
            const queue = doctorQueues[doc.id] || [];
            const emergencies = queue.filter(a => a.isEmergency).length;
            const overloaded = queue.length > 8;
            return (
              <div key={doc.id} className={`card border ${overloaded ? 'border-orange-200' : 'border-gray-100'}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center font-bold text-blue-700">
                      {doc.name?.[3]}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">{doc.name}</p>
                      <p className="text-xs text-slate-400">{doc.specialization}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {emergencies > 0 && <span className="badge-red">🚨 {emergencies}</span>}
                    {overloaded && <span className="badge-yellow">⚠️ Busy</span>}
                    <span className="badge-blue">{queue.length} in queue</span>
                  </div>
                </div>

                {queue.length === 0 ? (
                  <p className="text-slate-400 text-sm text-center py-3">Queue empty</p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {queue.slice(0, 6).map(apt => (
                      <div key={apt.id} className={`flex items-center gap-2 p-2 rounded-lg text-sm ${
                        apt.isEmergency ? 'bg-red-50 border border-red-100' :
                        apt.status === 'ARRIVED' ? 'bg-green-50' : 'bg-gray-50'
                      }`}>
                        <span className="w-5 h-5 bg-blue-100 text-blue-700 text-xs rounded font-bold flex items-center justify-center">
                          {apt.queuePosition}
                        </span>
                        <span className="flex-1 font-medium text-slate-700 truncate">{apt.patientName}</span>
                        <span className="text-xs text-slate-400">{apt.predictedWaitingMinutes}m</span>
                        <div className="flex gap-1">
                          {apt.status === 'ARRIVED' && (
                            <button onClick={() => handleComplete(apt.id)} className="text-xs bg-green-500 text-white px-2 py-0.5 rounded hover:bg-green-600">✓</button>
                          )}
                          {!apt.isEmergency && (
                            <button onClick={() => handleEmergency(apt.id)} className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded hover:bg-red-200">🚨</button>
                          )}
                        </div>
                      </div>
                    ))}
                    {queue.length > 6 && <p className="text-xs text-center text-slate-400 py-1">+{queue.length - 6} more</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}