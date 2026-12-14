import React, { createContext, useContext, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { loadStripe } from '@stripe/stripe-js';
import api from '../api/client';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const { i18n } = useTranslation();

  const { data } = useQuery({
    queryKey: ['public-settings'],
    queryFn: async () => {
      const res = await api.get('/settings/public');
      return res.data.settings;
    },
    staleTime: 1000 * 60 * 5,
  });

  const settings = data || {};
  const stripeKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY || settings.stripe_publishable_key;
  const stripePromise = useMemo(
    () => (stripeKey && !stripeKey.includes('your_publishable_key') ? loadStripe(stripeKey) : null),
    [stripeKey]
  );

  const localized = (obj, baseField) => {
    if (!obj) return '';
    const lang = i18n.language === 'en' ? 'en' : 'it';
    return obj[`${baseField}_${lang}`] ?? obj[`${baseField}_it`] ?? obj[baseField] ?? '';
  };

  return (
    <SettingsContext.Provider value={{ settings, stripePromise, localized }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
