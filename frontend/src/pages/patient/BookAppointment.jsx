import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { format, addDays } from 'date-fns';
import { ChevronRight, Clock, Star, AlertTriangle } from 'lucide-react';

export default function BookAppointment() {
  const { t } = useTranslation();
  const [step, setStep] = useState(1);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [isEmergency, setIsEmergency] = useState(false);
  const [notes, setNotes] = useState('');
  const [slotAvailability, setSlotAvailability] = useState({});
  const [loading, setLoading] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    api.get('/doctors').then(r => setDoctors(r.data));
  }, []);

  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      api.get(`/appointments/doctor/${selectedDoctor.id}/slots?date=${selectedDate}`)
        .then(r => setSlotAvailability(r.data));
    }
  }, [selectedDoctor, selectedDate]);

  const getNextDays = () => {
    const days = [];
    for (let i = 0; i < 14; i++) {
      const d = addDays(new Date(), i + 1);
      days.push({ value: format(d, 'yyyy-MM-dd'), label: format(d, 'EEE, MMM d'), day: format(d, 'EEEE') });
    }
    return days;
  };

  const isDayAvailable = (day) => {
    if (!selectedDoctor) return false;
    return selectedDoctor.availableDays?.some(d => d.toLowerCase() === day.toLowerCase());
  };

  const isSlotFull = (slot) => {
    const count = slotAvailability[slot] || 0;
    const max = selectedDoctor?.maxPatientsPerHour || 4;
    return count >= max;
  };

  const handleBook = async () => {
    if (!selectedDoctor || !selectedDate || !selectedSlot) {
      toast.error('Please complete all selections');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/appointments/book', {
        doctorId: selectedDoctor.id,
        appointmentDate: selectedDate,
        timeSlot: selectedSlot,
        isEmergency,
        notes,
      });
      setBookingResult(res.data);
      toast.success(t('appointment_booked'));
      setStep(4);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  const filteredDoctors = doctors.filter(d =>
    !filter || d.name?.toLowerCase().includes(filter.toLowerCase()) ||
    d.specialization?.toLowerCase().includes(filter.toLowerCase()) ||
    d.department?.toLowerCase().includes(filter.toLowerCase())
  );

  if (step === 4 && bookingResult) {
    return (
      <div className="max-w-xl mx-auto animate-slide-up">
        <div className="card text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">✅</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-800 mb-2">Appointment Confirmed!</h2>
          <p className="text-slate-500 text-sm mb-6">Your appointment has been successfully booked.</p>

          <div className="bg-blue-50 rounded-2xl p-4 mb-6 text-left space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Doctor</span>
              <span className="font-semibold text-slate-800">Dr. {bookingResult.doctorName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Date</span>
              <span className="font-semibold text-slate-800">{bookingResult.appointmentDate}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Time</span>
              <span className="font-semibold text-slate-800">{bookingResult.timeSlot}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Queue Position</span>
              <span className="font-bold text-medical-blue">#{bookingResult.queuePosition}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">{t('waiting_time')}</span>
              <span className="font-bold text-green-600">{bookingResult.predictedWaitingMinutes} {t('minutes')}</span>
            </div>
          </div>

          {bookingResult.qrCode && (
            <div className="mb-6">
              <p className="text-sm text-slate-500 mb-3 flex items-center justify-center gap-1">
                <span>📱</span> Show this QR code at the hospital entrance
              </p>
              <img src={bookingResult.qrCode} alt="QR Code" className="w-40 h-40 mx-auto border-4 border-blue-100 rounded-2xl" />
            </div>
          )}

          {bookingResult.isEmergency && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-sm text-red-700 flex items-center gap-2">
              <AlertTriangle size={16} />
              Emergency priority applied — you've been moved to the front of the queue.
            </div>
          )}

          <button onClick={() => { setStep(1); setBookingResult(null); setSelectedDoctor(null); setSelectedDate(''); setSelectedSlot(''); setIsEmergency(false); }}
            className="btn-primary w-full">Book Another Appointment</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Steps */}
      <div className="flex items-center gap-2 mb-6">
        {['Select Doctor', 'Choose Date & Time', 'Confirm Booking'].map((label, i) => (
          <React.Fragment key={i}>
            <div className={`flex items-center gap-2 ${step > i + 1 ? 'text-green-600' : step === i + 1 ? 'text-medical-blue' : 'text-slate-300'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${step > i + 1 ? 'bg-green-100 border-green-500' : step === i + 1 ? 'bg-blue-100 border-medical-blue' : 'border-gray-200'}`}>
                {step > i + 1 ? '✓' : i + 1}
              </div>
              <span className="text-sm font-medium hidden sm:block">{label}</span>
            </div>
            {i < 2 && <ChevronRight size={16} className="text-gray-300 flex-shrink-0" />}
          </React.Fragment>
        ))}
      </div>

      {/* Step 1: Select Doctor */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="card">
            <h2 className="font-display font-bold text-slate-800 text-lg mb-1">{t('select_doctor')}</h2>
            <p className="text-slate-500 text-sm mb-4">Choose from our specialist doctors</p>
            <input className="input-field" placeholder="Search by name, specialization..." value={filter} onChange={e => setFilter(e.target.value)} />
          </div>
          <div className="grid gap-4">
            {filteredDoctors.map(doctor => (
              <div key={doctor.id} onClick={() => { setSelectedDoctor(doctor); setStep(2); }}
                className="card cursor-pointer hover:shadow-card-hover hover:border-blue-200 border border-transparent transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center font-bold text-blue-700 text-xl flex-shrink-0">
                    {doctor.name?.[3]?.toUpperCase() || '👨'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-slate-800">{doctor.name}</h3>
                      <span className="badge-blue">{doctor.specialization}</span>
                    </div>
                    <p className="text-sm text-slate-500">{doctor.qualification} • {doctor.experience} yrs exp</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                      <span className="flex items-center gap-1"><Star size={11} className="text-yellow-400" /> {doctor.rating?.toFixed(1)}</span>
                      <span>⏱ {doctor.avgConsultationMinutes} min avg</span>
                      <span>👥 {doctor.maxPatientsPerHour}/hr max</span>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-slate-300 flex-shrink-0" />
                </div>
                <div className="mt-3 flex flex-wrap gap-1">
                  {doctor.availableDays?.map(day => (
                    <span key={day} className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full">{day.slice(0,3)}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Date & Slot */}
      {step === 2 && selectedDoctor && (
        <div className="space-y-4">
          <button onClick={() => setStep(1)} className="text-sm text-slate-500 hover:text-medical-blue flex items-center gap-1">← Back</button>
          <div className="card">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center font-bold text-blue-700 text-lg">
                {selectedDoctor.name?.[3]}
              </div>
              <div>
                <h3 className="font-bold text-slate-800">{selectedDoctor.name}</h3>
                <p className="text-sm text-slate-500">{selectedDoctor.specialization}</p>
              </div>
            </div>

            <h3 className="font-semibold text-slate-700 mb-3">{t('select_date')}</h3>
            <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
              {getNextDays().map(d => {
                const avail = isDayAvailable(d.day);
                return (
                  <button key={d.value} disabled={!avail} onClick={() => setSelectedDate(d.value)}
                    className={`flex-shrink-0 px-4 py-3 rounded-xl text-center transition-all border ${
                      selectedDate === d.value ? 'bg-medical-blue text-white border-medical-blue' :
                      avail ? 'bg-white border-gray-200 hover:border-blue-300 text-slate-700' :
                      'bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed'
                    }`}>
                    <div className="text-xs font-medium">{d.label.split(',')[0]}</div>
                    <div className="text-sm font-bold mt-0.5">{d.label.split(' ')[1]}</div>
                    <div className="text-xs mt-0.5">{d.label.split(' ')[2]}</div>
                  </button>
                );
              })}
            </div>

            {selectedDate && (
              <>
                <h3 className="font-semibold text-slate-700 mb-3">{t('select_slot')}</h3>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mb-6">
                  {selectedDoctor.timeSlots?.map(slot => {
                    const full = isSlotFull(slot);
                    return (
                      <button key={slot} disabled={full} onClick={() => setSelectedSlot(slot)}
                        className={`py-2 px-3 rounded-xl text-xs font-medium transition-all border ${
                          selectedSlot === slot ? 'bg-medical-blue text-white border-medical-blue' :
                          full ? 'bg-gray-100 text-gray-300 cursor-not-allowed border-gray-100' :
                          'bg-white border-gray-200 hover:border-blue-300 text-slate-700'
                        }`}>
                        {slot}
                        {full && <div className="text-gray-300 text-xs">Full</div>}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            <div className="mb-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={isEmergency} onChange={e => setIsEmergency(e.target.checked)} className="w-4 h-4 rounded accent-red-500" />
                <span className="text-sm font-medium text-red-600 flex items-center gap-1">
                  <AlertTriangle size={14} /> Mark as Emergency (will be prioritized in queue)
                </span>
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Notes (optional)</label>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
                placeholder="Describe your symptoms..." className="input-field resize-none" />
            </div>

            <button onClick={() => setStep(3)} disabled={!selectedDate || !selectedSlot}
              className="btn-primary w-full mt-5">Continue to Confirm</button>
          </div>
        </div>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && (
        <div className="space-y-4">
          <button onClick={() => setStep(2)} className="text-sm text-slate-500 hover:text-medical-blue flex items-center gap-1">← Back</button>
          <div className="card">
            <h2 className="font-display font-bold text-slate-800 text-lg mb-5">Confirm Your Appointment</h2>
            <div className="bg-blue-50 rounded-2xl p-5 space-y-4 mb-6">
              {[
                ['Doctor', `Dr. ${selectedDoctor?.name}`],
                ['Specialization', selectedDoctor?.specialization],
                ['Date', selectedDate],
                ['Time', selectedSlot],
                ['Emergency', isEmergency ? '🚨 Yes — Priority Queue' : 'No'],
                ['Notes', notes || 'None'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between text-sm">
                  <span className="text-slate-500">{k}</span>
                  <span className="font-medium text-slate-800 text-right max-w-xs">{v}</span>
                </div>
              ))}
            </div>
            {isEmergency && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700 flex items-start gap-2 mb-5">
                <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" />
                <span>Emergency cases are prioritized in the queue. Other patients will be notified of the delay.</span>
              </div>
            )}
            <button onClick={handleBook} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : null}
              Confirm Booking
            </button>
          </div>
        </div>
      )}
    </div>
  );
}