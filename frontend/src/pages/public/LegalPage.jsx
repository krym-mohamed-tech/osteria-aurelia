import React from 'react';
import { useTranslation } from 'react-i18next';

export default function LegalPage({ type }) {
  const { i18n } = useTranslation();
  const isIt = i18n.language !== 'en';

  const titles = {
    privacy: isIt ? 'Informativa sulla Privacy' : 'Privacy Policy',
    terms: isIt ? 'Termini e Condizioni' : 'Terms & Conditions',
    cookies: isIt ? 'Cookie Policy' : 'Cookie Policy',
  };

  return (
    <div className="container py-5" style={{ maxWidth: 820 }}>
      <div className="oa-card p-4 p-lg-5">
        <h1 className="display-5 mb-4">{titles[type]}</h1>
        <p className="text-muted" style={{ lineHeight: 1.8 }}>
          {isIt
            ? 'Osteria Aurelia tratta i dati personali in conformità al Regolamento Europeo GDPR (UE 2016/679) esclusivamente per la gestione degli ordini, delle prenotazioni e delle comunicazioni di servizio. I pagamenti con carta sono elaborati direttamente su infrastruttura certificata Stripe PCI-DSS e nessun dato della carta viene mai salvato sui nostri server.'
            : 'Osteria Aurelia processes personal data in full compliance with GDPR (EU 2016/679) solely for managing food orders, table reservations, and service notifications. Card payments are processed directly via PCI-DSS certified Stripe infrastructure and no card details are ever stored on our servers.'}
        </p>
      </div>
    </div>
  );
}
