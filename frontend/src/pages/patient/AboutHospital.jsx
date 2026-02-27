import React from 'react';
import { useTranslation } from 'react-i18next';

const facilities = [
  { icon: '🫀', name: 'Cardiology', desc: 'State-of-the-art cardiac care with 24/7 ICU' },
  { icon: '🧠', name: 'Neurology', desc: 'Advanced brain and spine treatment center' },
  { icon: '🦴', name: 'Orthopedics', desc: 'Joint replacement & sports injury specialists' },
  { icon: '👶', name: 'Pediatrics', desc: 'Compassionate care for children of all ages' },
  { icon: '🔬', name: 'Diagnostics', desc: 'MRI, CT Scan, X-Ray & Pathology lab' },
  { icon: '🚑', name: 'Emergency', desc: '24/7 trauma & emergency care unit' },
  { icon: '💊', name: 'Pharmacy', desc: 'Round-the-clock pharmacy services' },
  { icon: '🩸', name: 'Blood Bank', desc: 'Licensed blood bank with all groups' },
];

const departments = [
  'General Medicine', 'Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics',
  'Gynecology', 'Dermatology', 'ENT', 'Ophthalmology', 'Psychiatry',
  'Oncology', 'Nephrology', 'Gastroenterology', 'Pulmonology', 'Endocrinology',
];

export default function AboutHospital() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero */}
      <div className="bg-gradient-to-r from-blue-600 to-teal-600 rounded-2xl p-8 text-white">
        <div className="text-4xl mb-4">🏥</div>
        <h1 className="font-display text-3xl font-bold mb-2">City Medical Center</h1>
        <p className="text-blue-100 max-w-xl">A premier multi-specialty hospital committed to providing world-class healthcare with compassion, excellence, and innovation since 1985.</p>
        <div className="grid grid-cols-3 gap-4 mt-6">
          {[['25+', 'Departments'],['200+', 'Expert Doctors'],['50,000+', 'Patients/Year']].map(([n,l]) => (
            <div key={l} className="bg-white/15 rounded-xl p-3 text-center">
              <div className="font-display font-bold text-xl">{n}</div>
              <div className="text-blue-200 text-xs">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Facilities */}
      <div className="card">
        <h2 className="font-display font-bold text-slate-800 text-xl mb-5">{t('facilities')}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {facilities.map(f => (
            <div key={f.name} className="bg-gradient-to-br from-blue-50 to-white rounded-2xl p-4 border border-blue-100 hover:shadow-card transition-shadow">
              <div className="text-3xl mb-2">{f.icon}</div>
              <h3 className="font-semibold text-slate-800 text-sm mb-1">{f.name}</h3>
              <p className="text-xs text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Departments */}
      <div className="card">
        <h2 className="font-display font-bold text-slate-800 text-xl mb-4">Our Departments</h2>
        <div className="flex flex-wrap gap-2">
          {departments.map(d => (
            <span key={d} className="bg-blue-50 text-blue-700 border border-blue-100 px-3 py-1.5 rounded-full text-sm font-medium">{d}</span>
          ))}
        </div>
      </div>

      {/* Contact */}
      <div className="card">
        <h2 className="font-display font-bold text-slate-800 text-xl mb-5">{t('contact')}</h2>
        <div className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-4">
            {[
              ['📍', 'Address', '123 Medical Drive, Health City, HC 456789'],
              ['📞', 'Phone', '+91 98765 43210'],
              ['📧', 'Email', 'info@citymedical.com'],
              ['🌐', 'Website', 'www.citymedicalcenter.com'],
            ].map(([icon, label, value]) => (
              <div key={label} className="flex items-start gap-3">
                <span className="text-xl flex-shrink-0">{icon}</span>
                <div>
                  <p className="text-xs text-slate-400">{label}</p>
                  <p className="text-sm font-medium text-slate-700">{value}</p>
                </div>
              </div>
            ))}
          </div>
          <div>
            <h3 className="font-semibold text-slate-700 mb-3">Working Hours</h3>
            <div className="space-y-2 text-sm">
              {[
                ['Monday – Friday', '8:00 AM – 8:00 PM', true],
                ['Saturday', '8:00 AM – 6:00 PM', true],
                ['Sunday', '10:00 AM – 4:00 PM', false],
                ['Emergency', '24 / 7', true],
              ].map(([day, hours, open]) => (
                <div key={day} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                  <span className="text-slate-600">{day}</span>
                  <span className={`font-medium ${open ? 'text-green-600' : 'text-orange-500'}`}>{hours}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}