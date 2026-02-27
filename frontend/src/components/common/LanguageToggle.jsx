import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

export default function LanguageToggle() {
  const { i18n } = useTranslation();
  const toggle = () => i18n.changeLanguage(i18n.language === 'en' ? 'hi' : 'en');

  return (
    <button onClick={toggle}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-slate-600 hover:bg-blue-50 hover:border-blue-200 hover:text-medical-blue transition-all">
      <Globe size={14} />
      <span className="font-medium">{i18n.language === 'en' ? 'हिंदी' : 'English'}</span>
    </button>
  );
}