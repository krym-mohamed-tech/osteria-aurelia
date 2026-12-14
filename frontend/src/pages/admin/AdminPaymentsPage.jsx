import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/client';

export default function AdminPaymentsPage() {
  const { t, i18n } = useTranslation();
  const formatCurrency = (value) => new Intl.NumberFormat(i18n.language, {
    style: 'currency',
    currency: 'EUR',
  }).format(Number(value) || 0);
  const { data } = useQuery({
    queryKey: ['admin-payments'],
    queryFn: async () => (await api.get('/admin/payments')).data,
  });

  return (
    <div>
      <h2 className="mb-4">{t('admin.payments')}</h2>
      <div className="oa-card p-3">
        <table className="table align-middle mb-0">
          <thead>
            <tr><th>ID</th><th>{t('admin.customer')}</th><th>{t('admin.provider')}</th><th>{t('admin.method')}</th><th>{t('admin.amount')}</th><th>{t('common.status')}</th><th>{t('common.date')}</th></tr>
          </thead>
          <tbody>
            {(data?.data || []).map((p) => (
              <tr key={p.id}>
                <td>#{p.id}</td>
                <td>{p.user?.name || t('admin.guest')}</td>
                <td className="small">{t(`admin.paymentMethods.${p.provider}`)}</td>
                <td className="small">{t(`admin.paymentMethods.${p.payment_method}`)}</td>
                <td className="fw-bold">{formatCurrency(p.amount)}</td>
                <td><span className={`badge ${p.status === 'succeeded' ? 'bg-success' : p.status === 'failed' ? 'bg-danger' : 'bg-warning text-dark'}`}>{t(`admin.paymentStatuses.${p.status}`)}</span></td>
                <td className="small text-muted">{new Date(p.created_at).toLocaleString(i18n.language)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
