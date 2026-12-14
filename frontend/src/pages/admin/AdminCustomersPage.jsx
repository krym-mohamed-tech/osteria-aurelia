import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/client';

export default function AdminCustomersPage() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['admin-customers'],
    queryFn: async () => (await api.get('/admin/customers')).data,
  });

  const toggleMutation = useMutation({
    mutationFn: async (id) => (await api.post(`/admin/customers/${id}/toggle-active`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-customers'] }),
  });

  return (
    <div>
      <h2 className="mb-4">{t('admin.customers')}</h2>
      <div className="oa-card p-3">
        <table className="table align-middle mb-0">
          <thead>
            <tr><th>{t('admin.name')}</th><th>{t('admin.email')}</th><th>{t('admin.orders')}</th><th>{t('admin.reservations')}</th><th>{t('admin.totalSpend')}</th><th>{t('common.status')}</th></tr>
          </thead>
          <tbody>
            {(data?.data || []).map((c) => (
              <tr key={c.id}>
                <td className="fw-semibold">{c.name}</td>
                <td>{c.email}</td>
                <td>{c.orders_count}</td>
                <td>{c.reservations_count}</td>
                <td className="fw-bold">{new Intl.NumberFormat(i18n.language, { style: 'currency', currency: 'EUR' }).format(Number(c.total_spent) || 0)}</td>
                <td>
                  <button className={`btn btn-sm ${c.is_active ? 'btn-success' : 'btn-danger'}`} onClick={() => toggleMutation.mutate(c.id)}>
                    {c.is_active ? t('admin.active') : t('admin.blocked')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
