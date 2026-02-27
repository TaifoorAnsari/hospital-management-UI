// MOCK API — works without backend
const delay = (ms = 400) => new Promise(res => setTimeout(res, ms));

const mockDoctors = [
  { id: 1, name: "Dr. Arjun Mehta", specialization: "Cardiology", department: "Cardiology", qualification: "MD, DM Cardiology", avgConsultationMinutes: 15, maxPatientsPerHour: 4, experience: 10, rating: 4.8, totalPatients: 1200, availableDays: ["Monday","Tuesday","Wednesday","Thursday","Friday"], timeSlots: ["09:00","09:30","10:00","10:30","11:00","11:30","14:00","14:30","15:00","15:30"] },
  { id: 2, name: "Dr. Sneha Patel", specialization: "Pediatrics", department: "Pediatrics", qualification: "MBBS, MD Pediatrics", avgConsultationMinutes: 20, maxPatientsPerHour: 3, experience: 8, rating: 4.9, totalPatients: 980, availableDays: ["Monday","Wednesday","Friday","Saturday"], timeSlots: ["10:00","10:30","11:00","11:30","15:00","15:30","16:00"] },
  { id: 3, name: "Dr. Rahul Verma", specialization: "Orthopedics", department: "Orthopedics", qualification: "MS Orthopedics", avgConsultationMinutes: 25, maxPatientsPerHour: 2, experience: 12, rating: 4.7, totalPatients: 750, availableDays: ["Tuesday","Thursday","Saturday"], timeSlots: ["09:00","09:30","10:00","14:00","14:30","15:00"] },
  { id: 4, name: "Dr. Ananya Singh", specialization: "Neurology", department: "Neurology", qualification: "MD, DM Neurology", avgConsultationMinutes: 30, maxPatientsPerHour: 2, experience: 15, rating: 4.9, totalPatients: 600, availableDays: ["Monday","Tuesday","Wednesday","Thursday"], timeSlots: ["10:00","10:30","11:00","14:00","14:30"] },
  { id: 5, name: "Dr. Vikram Joshi", specialization: "General Medicine", department: "General Medicine", qualification: "MBBS, MD", avgConsultationMinutes: 10, maxPatientsPerHour: 6, experience: 5, rating: 4.6, totalPatients: 2000, availableDays: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"], timeSlots: ["09:00","09:15","09:30","09:45","10:00","10:15","10:30","10:45","11:00","14:00","14:30","15:00","15:30"] },
];

let mockAppointments = [
  { id: 1, patientId: 1, patientName: "Rajesh Kumar", patientEmail: "patient@hospital.com", patientPhone: "9898989898", doctorId: 1, doctorName: "Arjun Mehta", specialization: "Cardiology", appointmentDate: new Date().toISOString().split('T')[0], timeSlot: "10:00", status: "ARRIVED", isEmergency: false, queuePosition: 2, predictedWaitingMinutes: 15, qrCode: null, token: "demo-token-1", notes: "Chest pain checkup", createdAt: new Date().toISOString() },
  { id: 2, patientId: 1, patientName: "Rajesh Kumar", patientEmail: "patient@hospital.com", patientPhone: "9898989898", doctorId: 2, doctorName: "Sneha Patel", specialization: "Pediatrics", appointmentDate: new Date().toISOString().split('T')[0], timeSlot: "11:00", status: "BOOKED", isEmergency: false, queuePosition: 1, predictedWaitingMinutes: 5, qrCode: null, token: "demo-token-2", notes: "", createdAt: new Date().toISOString() },
  { id: 3, patientId: 1, patientName: "Rajesh Kumar", patientEmail: "patient@hospital.com", doctorId: 1, doctorName: "Arjun Mehta", specialization: "Cardiology", appointmentDate: "2025-01-15", timeSlot: "09:30", status: "COMPLETED", isEmergency: false, queuePosition: 1, predictedWaitingMinutes: 0, token: "demo-token-3", createdAt: new Date().toISOString() },
];

let nextId = 10;

const mockSlots = {};

const generateQr = (token) =>
  `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=HOSPITAL_CHECKIN:${token}`;

// ─── MOCK HANDLERS ────────────────────────────────────────────────────────────
const handlers = {
  'GET /auth/me': async () => {
    const u = JSON.parse(localStorage.getItem('user') || 'null');
    if (!u) throw { response: { status: 401 } };
    return u;
  },

  'POST /auth/login': async (data) => {
    await delay();
    const accounts = {
      'patient@hospital.com':      { id: 1, name: 'Rajesh Kumar',  role: 'PATIENT',       doctorId: 0 },
      'arjun@hospital.com':        { id: 2, name: 'Dr. Arjun Mehta', role: 'DOCTOR',       doctorId: 1 },
      'sneha@hospital.com':        { id: 3, name: 'Dr. Sneha Patel', role: 'DOCTOR',       doctorId: 2 },
      'receptionist@hospital.com': { id: 4, name: 'Priya Sharma',  role: 'RECEPTIONIST',  doctorId: 0 },
    };
    const user = accounts[data.email];
    if (!user || data.password !== 'password123') {
      throw { response: { data: { error: 'Invalid email or password' } } };
    }
    return { ...user, email: data.email, token: 'mock-jwt-token' };
  },

  'POST /auth/register': async () => { await delay(); return { message: 'Registered successfully' }; },

  'GET /doctors': async () => { await delay(); return mockDoctors; },
  'GET /doctors/:id': async (_, id) => { await delay(); return mockDoctors.find(d => d.id == id); },

  'GET /appointments/my': async () => {
    await delay();
    return mockAppointments.filter(a => a.patientId === 1);
  },

  'GET /appointments/doctor/:id/queue': async (_, id) => {
    await delay();
    return mockAppointments.filter(a => a.doctorId == id && ['BOOKED','ARRIVED'].includes(a.status));
  },

  'GET /appointments/doctor/:id': async (_, id) => {
    await delay();
    return mockAppointments.filter(a => a.doctorId == id);
  },

  'GET /appointments/doctor/:id/slots': async (_, id) => {
    await delay();
    const doc = mockDoctors.find(d => d.id == id);
    const result = {};
    (doc?.timeSlots || []).forEach(s => { result[s] = Math.floor(Math.random() * 3); });
    return result;
  },

  'GET /appointments/stats': async () => {
    await delay();
    return {
      totalBooked: mockAppointments.filter(a => a.status === 'BOOKED').length,
      totalArrived: mockAppointments.filter(a => a.status === 'ARRIVED').length,
      totalCompleted: mockAppointments.filter(a => a.status === 'COMPLETED').length,
      emergencyCases: mockAppointments.filter(a => a.isEmergency).length,
    };
  },

  'POST /appointments/book': async (data) => {
    await delay(600);
    const doctor = mockDoctors.find(d => d.id === data.doctorId);
    const token = 'token-' + nextId;
    const apt = {
      id: nextId++,
      patientId: 1,
      patientName: 'Rajesh Kumar',
      patientEmail: 'patient@hospital.com',
      patientPhone: '9898989898',
      doctorId: data.doctorId,
      doctorName: doctor?.name?.replace('Dr. ', '') || 'Unknown',
      specialization: doctor?.specialization || '',
      appointmentDate: data.appointmentDate,
      timeSlot: data.timeSlot,
      status: 'BOOKED',
      isEmergency: data.isEmergency || false,
      queuePosition: mockAppointments.filter(a => a.doctorId === data.doctorId && a.status !== 'CANCELLED').length + 1,
      predictedWaitingMinutes: Math.floor(Math.random() * 30) + 10,
      qrCode: generateQr(token),
      token,
      notes: data.notes || '',
      createdAt: new Date().toISOString(),
    };
    mockAppointments.push(apt);
    return apt;
  },

  'POST /appointments/:id/complete': async (_, id) => {
    await delay();
    const apt = mockAppointments.find(a => a.id == id);
    if (apt) { apt.status = 'COMPLETED'; apt.completedAt = new Date().toISOString(); }
    return apt;
  },

  'POST /appointments/:id/emergency': async (_, id) => {
    await delay();
    const apt = mockAppointments.find(a => a.id == id);
    if (apt) { apt.isEmergency = true; apt.queuePosition = 1; apt.predictedWaitingMinutes = 0; }
    return apt;
  },

  'POST /appointments/:id/cancel': async (_, id) => {
    await delay();
    const apt = mockAppointments.find(a => a.id == id);
    if (apt) apt.status = 'CANCELLED';
    return apt;
  },

  'POST /appointments/checkin/:token': async (_, token) => {
    await delay();
    const apt = mockAppointments.find(a => a.token === token);
    if (!apt) throw { response: { data: { error: 'Invalid token — appointment not found' } } };
    if (apt.status !== 'BOOKED') throw { response: { data: { error: `Cannot check in — status is already ${apt.status}` } } };
    apt.status = 'ARRIVED';
    apt.arrivedAt = new Date().toISOString();
    return apt;
  },
};

// ─── ROUTER ───────────────────────────────────────────────────────────────────
function matchRoute(method, url) {
  const path = url.split('?')[0];
  for (const [key, fn] of Object.entries(handlers)) {
    const [hMethod, hPath] = key.split(' ');
    if (hMethod !== method) continue;
    const hParts = hPath.split('/');
    const pParts = path.split('/');
    if (hParts.length !== pParts.length) continue;
    const params = {};
    let match = true;
    for (let i = 0; i < hParts.length; i++) {
      if (hParts[i].startsWith(':')) { params[hParts[i].slice(1)] = pParts[i]; }
      else if (hParts[i] !== pParts[i]) { match = false; break; }
    }
    if (match) return { fn, params };
  }
  return null;
}

// ─── FAKE AXIOS ───────────────────────────────────────────────────────────────
const api = {
  get: async (url) => {
    const path = url.split('?')[0].replace(/^\/api/, '');
    const result = matchRoute('GET', path);
    if (!result) { console.warn('Mock: no handler for GET', path); return { data: [] }; }
    const [, id] = path.split('/').slice(-1);
    const data = await result.fn(null, Object.values(result.params)[0]);
    return { data };
  },
  post: async (url, body) => {
    const path = url.replace(/^\/api/, '');
    const result = matchRoute('POST', path);
    if (!result) { console.warn('Mock: no handler for POST', path); return { data: {} }; }
    const data = await result.fn(body, Object.values(result.params)[0]);
    return { data };
  },
  put: async (url, body) => ({ data: body }),
  delete: async () => ({ data: {} }),
  interceptors: { request: { use: () => {} }, response: { use: () => {} } },
  defaults: { headers: { common: {} } },
};

export default api;