import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { format } from 'date-fns';

export default function DoctorAppointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.doctorId) return;
    setLoading(true);
    api.get(`/appointments/doctor/${user.doctorId}?date=${date}`)
      .then(r => setAppointments(r.data)).finally(() => setLoading(false));
  }, [user, date]);

  const statusColors = { BOOKED:'bg-blue-100 text-blue-700', ARRIVED:'bg-green-100 text-green-700', COMPLETED:'bg-gray-100 text-gray-500', CANCELLED:'bg-red-50 text-red-400' };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800">Appointments</h1>
          <p className="text-slate-500 text-sm mt-1">View all appointments for a selected date</p>
        </div>
        <input type="date" value={date} onChange={e => setDate(e.target.value)} className="input-field w-auto" />
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-700">{appointments.length} appointments on {date}</h3>
          <div className="flex gap-2 text-xs">
            {['BOOKED','ARRIVED','COMPLETED','CANCELLED'].map(s => (
              <span key={s} className={`px-2 py-1 rounded-full ${statusColors[s]}`}>
                {appointments.filter(a => a.status === s).length} {s.toLowerCase()}
              </span>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />)}</div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <div className="text-4xl mb-3">📅</div>
            <p>No appointments on this date</p>
          </div>
        ) : (
          <div className="space-y-2">
            {appointments.sort((a,b) => (a.queuePosition||99) - (b.queuePosition||99)).map(apt => (
              <div key={apt.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
                <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-700 font-bold text-sm">
                  {apt.queuePosition || '-'}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-slate-800">{apt.patientName}</span>
                    {apt.isEmergency && <span className="text-xs text-red-500 font-medium">🚨</span>}
                  </div>
                  <span className="text-xs text-slate-400">{apt.timeSlot} • {apt.predictedWaitingMinutes}m wait</span>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${statusColors[apt.status] || 'bg-gray-100'}`}>{apt.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}