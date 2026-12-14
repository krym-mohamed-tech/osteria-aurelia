import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, Phone, Mail } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../api/client';
import { useSettings } from '../../context/SettingsContext';

export default function ContactPage() {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await api.post('/contact', form);
      toast.success(data.message);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <span className="oa-section-eyebrow">Osteria Aurelia</span>
        <h1 className="display-4 mt-1">{t('nav.contact')}</h1>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="oa-card p-4 h-100">
            <h4 className="mb-4">{t('home.contactTitle')}</h4>
            <p className="d-flex align-items-center gap-3 mb-3">
              <MapPin size={18} color="#B85D3B" /> {settings.restaurant_address || 'Via Margutta 48, 00187 Roma'}
            </p>
            <p className="d-flex align-items-center gap-3 mb-3">
              <Phone size={18} color="#B85D3B" /> {settings.restaurant_phone || '+39 06 8942 5510'}
            </p>
            <p className="d-flex align-items-center gap-3 mb-0">
              <Mail size={18} color="#B85D3B" /> {settings.restaurant_email || 'ciao@osteria-aurelia.it'}
            </p>
          </div>
        </div>

        <div className="col-lg-7">
          <form onSubmit={handleSubmit} className="oa-card p-4">
            <div className="row g-3">
              <div className="col-md-6">
                <input className="form-control" placeholder={t('auth.name')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="col-md-6">
                <input type="email" className="form-control" placeholder={t('auth.email')} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div className="col-12">
                <input className="form-control" placeholder="Subject / Oggetto" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
              </div>
              <div className="col-12">
                <textarea className="form-control" rows="4" placeholder="Message / Messaggio" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
              </div>
              <div className="col-12">
                <button type="submit" disabled={sending} className="btn btn-aurelia px-4">
                  {sending ? t('common.loading') : 'Invia / Send'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
