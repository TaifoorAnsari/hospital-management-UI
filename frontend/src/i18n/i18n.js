import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      // Nav
      "dashboard": "Dashboard",
      "appointments": "Appointments",
      "doctors": "Doctors",
      "queue": "Queue",
      "profile": "Profile",
      "logout": "Logout",
      "settings": "Settings",
      // Auth
      "login": "Login",
      "register": "Register",
      "email": "Email Address",
      "password": "Password",
      "name": "Full Name",
      "phone": "Phone Number",
      "sign_in": "Sign In",
      "sign_up": "Sign Up",
      "welcome_back": "Welcome Back",
      "create_account": "Create Account",
      "dont_have_account": "Don't have an account?",
      "have_account": "Already have an account?",
      // Patient
      "book_appointment": "Book Appointment",
      "my_appointments": "My Appointments",
      "waiting_time": "Estimated Waiting Time",
      "queue_position": "Your Queue Position",
      "checkin": "Check-In",
      "booked": "Booked",
      "arrived": "Arrived",
      "completed": "Completed",
      "cancelled": "Cancelled",
      "emergency": "Emergency",
      // Doctor
      "specialization": "Specialization",
      "available_days": "Available Days",
      "time_slots": "Time Slots",
      "experience": "Experience",
      "rating": "Rating",
      // Stats
      "total_booked": "Total Booked",
      "total_arrived": "Total Arrived",
      "total_completed": "Total Completed",
      "emergency_cases": "Emergency Cases",
      // Messages
      "appointment_booked": "Appointment booked successfully!",
      "check_in_success": "Checked in successfully!",
      "emergency_alert": "Emergency case prioritized. Your wait time has been updated.",
      "select_doctor": "Select Doctor",
      "select_date": "Select Date",
      "select_slot": "Select Time Slot",
      "minutes": "minutes",
      "in_queue": "in queue",
      "no_appointments": "No appointments found",
      "overload_alert": "Overload detected",
      "predict_wait": "Predicted Wait",
      "dept": "Department",
      "about": "About Hospital",
      "facilities": "Facilities",
      "contact": "Contact",
      "patient_dashboard": "Patient Dashboard",
      "doctor_dashboard": "Doctor Dashboard",
      "receptionist_dashboard": "Receptionist Dashboard",
    }
  },
  hi: {
    translation: {
      // Nav
      "dashboard": "डैशबोर्ड",
      "appointments": "अपॉइंटमेंट",
      "doctors": "डॉक्टर",
      "queue": "कतार",
      "profile": "प्रोफ़ाइल",
      "logout": "लॉगआउट",
      "settings": "सेटिंग्स",
      // Auth
      "login": "लॉगिन",
      "register": "पंजीकरण",
      "email": "ईमेल पता",
      "password": "पासवर्ड",
      "name": "पूरा नाम",
      "phone": "फोन नंबर",
      "sign_in": "साइन इन",
      "sign_up": "साइन अप",
      "welcome_back": "वापस स्वागत है",
      "create_account": "खाता बनाएं",
      "dont_have_account": "खाता नहीं है?",
      "have_account": "पहले से खाता है?",
      // Patient
      "book_appointment": "अपॉइंटमेंट बुक करें",
      "my_appointments": "मेरे अपॉइंटमेंट",
      "waiting_time": "अनुमानित प्रतीक्षा समय",
      "queue_position": "आपकी कतार स्थिति",
      "checkin": "चेक-इन",
      "booked": "बुक किया",
      "arrived": "पहुंचे",
      "completed": "पूर्ण",
      "cancelled": "रद्द",
      "emergency": "आपातकाल",
      // Doctor
      "specialization": "विशेषज्ञता",
      "available_days": "उपलब्ध दिन",
      "time_slots": "समय स्लॉट",
      "experience": "अनुभव",
      "rating": "रेटिंग",
      // Stats
      "total_booked": "कुल बुक",
      "total_arrived": "कुल आए",
      "total_completed": "कुल पूर्ण",
      "emergency_cases": "आपातकालीन मामले",
      // Messages
      "appointment_booked": "अपॉइंटमेंट सफलतापूर्वक बुक किया!",
      "check_in_success": "सफलतापूर्वक चेक-इन!",
      "emergency_alert": "आपातकालीन मामले को प्राथमिकता दी गई। आपका प्रतीक्षा समय अपडेट हो गया।",
      "select_doctor": "डॉक्टर चुनें",
      "select_date": "तारीख चुनें",
      "select_slot": "समय स्लॉट चुनें",
      "minutes": "मिनट",
      "in_queue": "कतार में",
      "no_appointments": "कोई अपॉइंटमेंट नहीं मिला",
      "overload_alert": "अधिभार का पता चला",
      "predict_wait": "अनुमानित प्रतीक्षा",
      "dept": "विभाग",
      "about": "अस्पताल के बारे में",
      "facilities": "सुविधाएं",
      "contact": "संपर्क",
      "patient_dashboard": "रोगी डैशबोर्ड",
      "doctor_dashboard": "डॉक्टर डैशबोर्ड",
      "receptionist_dashboard": "रिसेप्शनिस्ट डैशबोर्ड",
    }
  }
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false }
});

export default i18n;