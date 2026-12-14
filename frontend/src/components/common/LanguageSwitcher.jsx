import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

export default function LanguageSwitcher({ className = '' }) {
  const { i18n } = useTranslation();
  const current = i18n.language === 'en' ? 'en' : 'it';

  const toggle = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('oa_locale', lang);
  };

  return (
    <div className={`d-inline-flex align-items-center gap-1 border rounded-pill px-2 py-1 bg-white ${className}`}>
      <Globe size={14} className="text-muted ms-1" />
      <button
        type="button"
        onClick={() => toggle('it')}
        className={`btn btn-sm rounded-pill px-2 py-0 fw-semibold ${
          current === 'it' ? 'btn-aurelia' : 'btn-link text-decoration-none text-dark'
        }`}
        style={{ fontSize: '0.75rem' }}
      >
        IT
      </button>
      <button
        type="button"
        onClick={() => toggle('en')}
        className={`btn btn-sm rounded-pill px-2 py-0 fw-semibold ${
          current === 'en' ? 'btn-aurelia' : 'btn-link text-decoration-none text-dark'
        }`}
        style={{ fontSize: '0.75rem' }}
      >
        EN
      </button>
    </div>
  );
}
