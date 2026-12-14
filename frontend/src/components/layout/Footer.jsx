import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MapPin, Phone, Mail } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export default function Footer() {
  const { t } = useTranslation();
  const { settings } = useSettings();

  return (
    <footer className="oa-footer pt-5 pb-4 mt-5">
      <div className="container">
        <div className="row g-4 pb-4 border-bottom border-secondary border-opacity-25">
          <div className="col-lg-4">
            <h4 className="font-serif text-uppercase mb-3" style={{ color: 'var(--oa-gold)', letterSpacing: '0.1em' }}>
              {settings.restaurant_name || 'Osteria Aurelia'}
            </h4>
            <p className="small opacity-75 mb-3" style={{ lineHeight: 1.7 }}>
              {t('footer.aboutText')}
            </p>
            <div className="d-flex flex-column gap-2 small opacity-75">
              <span className="d-flex align-items-center gap-2">
                <MapPin size={14} color="#C9933B" /> {settings.restaurant_address || 'Via Margutta 48, 00187 Roma'}
              </span>
              <span className="d-flex align-items-center gap-2">
                <Phone size={14} color="#C9933B" /> {settings.restaurant_phone || '+39 06 8942 5510'}
              </span>
              <span className="d-flex align-items-center gap-2">
                <Mail size={14} color="#C9933B" /> {settings.restaurant_email || 'ciao@osteria-aurelia.it'}
              </span>
            </div>
          </div>

          <div className="col-6 col-lg-2 offset-lg-1">
            <h6 className="text-white mb-3">{t('footer.quickLinks')}</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li><Link to="/menu">{t('nav.menu')}</Link></li>
              <li><Link to="/reservations">{t('nav.reservations')}</Link></li>
              <li><Link to="/track-order">{t('nav.trackOrder')}</Link></li>
              <li><Link to="/about">{t('nav.about')}</Link></li>
              <li><Link to="/contact">{t('nav.contact')}</Link></li>
            </ul>
          </div>

          <div className="col-6 col-lg-2">
            <h6 className="text-white mb-3">{t('footer.legal')}</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li><Link to="/privacy-policy">{t('footer.privacy')}</Link></li>
              <li><Link to="/terms-and-conditions">{t('footer.terms')}</Link></li>
              <li><Link to="/cookie-policy">{t('footer.cookies')}</Link></li>
            </ul>
          </div>

          <div className="col-lg-3">
            <h6 className="text-white mb-3">{t('home.hoursTitle')}</h6>
            <ul className="list-unstyled small opacity-75 d-flex flex-column gap-1">
              {(settings.opening_hours || []).slice(0, 7).map((h, i) => (
                <li key={i} className="d-flex justify-content-between">
                  <span>{h.day_it}</span>
                  <span>{h.closed ? t('home.closed') : `${h.open} – ${h.close}`}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-3 d-flex flex-column flex-md-row justify-content-between align-items-center small opacity-75">
          <span>&copy; {new Date().getFullYear()} {settings.restaurant_name || 'Osteria Aurelia'}. {t('footer.rights')}</span>
          <span>EUR (&euro;) &bull; Stripe Secured Payments</span>
        </div>
      </div>
    </footer>
  );
}
