import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { RefreshCw } from 'lucide-react';

export default function QueueMonitor() {
  const [doctors, setDoctors] = useState([]);
  const [queues, setQueues] = useState({});
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const today = format(new Date(), 'yyyy-MM-dd');

  const fetchAll = async () => {
    const [docRes] = await Promise.all([api.get('/doctors')]);
    setDoctors(docRes.data);
    if (!selectedDoctor && docRes.data.length > 0) setSelectedDoctor(docRes.data[0]);
    const qs = {};
    for (const d of docRes.data) {
      const r = await api.get(`/appointments/doctor/${d.id}/queue?date=${today}`);
      qs[d.id] = r.data;
    }
    setQueues(qs);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const currentQueue = selectedDoctor ? (queues[selectedDoctor.id] || []) : [];

  const handleAction = async (action, id) => {
    try {
      await api.post(`/appointments/${id}/${action}`);
      toast.success(action === 'complete' ? 'Marked complete' : 'Emergency override done');
      fetchAll();
    } catch { toast.error('Action failed'); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800">Queue Monitor</h1>
          <p className="text-slate-500 text-sm mt-1">Live queue status for all doctors today</p>
        </div>
        <button onClick={fetchAll} className="btn-secondary flex items-center gap-2 text-sm">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {doctors.map(doc => (
          <button key={doc.id} onClick={() => setSelectedDoctor(doc)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
              selectedDoctor?.id === doc.id ? 'bg-medical-blue text-white border-medical-blue' : 'bg-white border-gray-200 text-slate-600 hover:border-blue-300'
            }`}>
            {doc.name}
            <span className={`ml-2 text-xs px-1.5 py-0.5 rounded-full ${selectedDoctor?.id === doc.id ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>
              {(queues[doc.id] || []).length}
            </span>
          </button>
        ))}
      </div>

      {selectedDoctor && (
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-bold text-slate-800">{selectedDoctor.name}'s Queue</h2>
              <p className="text-sm text-slate-500">{selectedDoctor.specialization} • {currentQueue.length} patients</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-xs text-slate-400">Live</span>
            </div>
          </div>

          {loading ? (
            <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}</div>
          ) : currentQueue.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <div className="text-4xl mb-2">✨</div>
              <p>Queue is empty</p>
            </div>
          ) : (
            <div className="space-y-3">
              {currentQueue.map(apt => (
                <div key={apt.id} className={`p-4 rounded-2xl border transition-all ${
                  apt.isEmergency ? 'bg-red-50 border-red-200' :
                  apt.status === 'ARRIVED' ? 'bg-green-50 border-green-200' :
                  'bg-gray-50 border-gray-100'
                }`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                      apt.isEmergency ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {apt.queuePosition}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-slate-800">{apt.patientName}</span>
                        {apt.isEmergency && <span className="badge-red">🚨</span>}
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          apt.status === 'ARRIVED' ? 'bg-green-100 text-green-700' :
                          apt.status === 'COMPLETED' ? 'bg-gray-100 text-gray-500' : 'bg-blue-100 text-blue-700'
                        }`}>{apt.status}</span>
                      </div>
                      <div className="text-xs text-slate-400 flex gap-3">
                        <span>📞 {apt.patientPhone || 'N/A'}</span>
                        <span>⏰ {apt.timeSlot}</span>
                        <span>⏳ ~{apt.predictedWaitingMinutes}m wait</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {apt.status === 'ARRIVED' && (
                        <button onClick={() => handleAction('complete', apt.id)}
                          className="text-xs bg-green-500 text-white px-3 py-1.5 rounded-lg hover:bg-green-600">✓ Done</button>
                      )}
                      {!apt.isEmergency && apt.status !== 'COMPLETED' && (
                        <button onClick={() => handleAction('emergency', apt.id)}
                          className="text-xs bg-red-100 text-red-700 px-3 py-1.5 rounded-lg hover:bg-red-200">🚨</button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}