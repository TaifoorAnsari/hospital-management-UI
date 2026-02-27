import React, { useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, QrCode } from 'lucide-react';

export default function CheckIn() {
  const [token, setToken] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleCheckIn = async (t) => {
    const checkToken = t || token;
    if (!checkToken) return toast.error('Please enter a token or scan QR code');
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.post(`/appointments/checkin/${checkToken.replace('HOSPITAL_CHECKIN:', '')}`);
      setResult(res.data);
      toast.success('Patient checked in successfully!');
    } catch (err) {
      setError(err.response?.data?.error || 'Check-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-800">QR Check-in</h1>
        <p className="text-slate-500 text-sm mt-1">Scan patient QR code or enter appointment token</p>
      </div>

      <div className="card">
        <div className="flex flex-col items-center py-8 text-center">
          <div className="w-24 h-24 bg-blue-50 rounded-2xl flex items-center justify-center mb-4 border-2 border-blue-100">
            <QrCode size={48} className="text-blue-400" />
          </div>
          <h3 className="font-semibold text-slate-700 mb-2">QR Scanner</h3>
          <p className="text-sm text-slate-400 mb-4">Use a barcode scanner device connected to this computer, or enter the token manually below</p>
          <p className="text-xs text-slate-300 bg-gray-50 rounded-lg px-3 py-2">
            When a QR code is scanned, the HOSPITAL_CHECKIN:token string will be automatically entered below
          </p>
        </div>

        <div className="border-t border-gray-100 pt-5">
          <label className="block text-sm font-medium text-slate-700 mb-2">Appointment Token</label>
          <div className="flex gap-3">
            <input
              value={token}
              onChange={e => setToken(e.target.value)}
              placeholder="Enter token or scan QR..."
              className="input-field flex-1"
              onKeyDown={e => e.key === 'Enter' && handleCheckIn()}
            />
            <button onClick={() => handleCheckIn()} disabled={loading} className="btn-primary whitespace-nowrap flex items-center gap-2">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : null}
              Check In
            </button>
          </div>
        </div>
      </div>

      {result && (
        <div className="card border border-green-200 bg-green-50 animate-slide-up">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle size={24} className="text-green-500" />
            <div>
              <h3 className="font-bold text-green-800">Check-in Successful!</h3>
              <p className="text-sm text-green-600">Patient has been marked as arrived</p>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 space-y-2">
            {[
              ['Patient', result.patientName],
              ['Doctor', `Dr. ${result.doctorName}`],
              ['Time Slot', result.timeSlot],
              ['Queue Position', `#${result.queuePosition}`],
              ['Est. Wait', `${result.predictedWaitingMinutes} minutes`],
              ['Status', result.status],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm">
                <span className="text-slate-500">{k}</span>
                <span className="font-medium text-slate-800">{v}</span>
              </div>
            ))}
          </div>
          <button onClick={() => { setResult(null); setToken(''); }} className="btn-success w-full mt-4 text-sm">Check in Another Patient</button>
        </div>
      )}

      {error && (
        <div className="card border border-red-200 bg-red-50 animate-slide-up">
          <div className="flex items-center gap-3">
            <XCircle size={24} className="text-red-500" />
            <div>
              <h3 className="font-bold text-red-700">Check-in Failed</h3>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}