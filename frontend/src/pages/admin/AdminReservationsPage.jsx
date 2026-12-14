import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import api from '../../api/client';

export default function AdminReservationsPage() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-reservations', statusFilter],
    queryFn: async () => (await api.get(`/admin/reservations${statusFilter ? `?status=${statusFilter}` : ''}`)).data,
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, status, deposit_status }) =>
      (await api.post(`/admin/reservations/${id}/status`, { status, deposit_status })).data,
    onSuccess: () => {
      toast.success(t('admin.reservationUpdated'));
      queryClient.invalidateQueries({ queryKey: ['admin-reservations'] });
    },
  });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">{t('admin.reservations')}</h2>
        <select className="form-select form-select-sm w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">{t('common.all')}</option>
          {['pending', 'confirmed', 'rejected', 'cancelled', 'completed', 'no_show'].map((s) => (
            <option key={s} value={s}>{t(`admin.reservationStatuses.${s}`)}</option>
          ))}
        </select>
      </div>

      <div className="oa-card p-3">
        {isLoading ? (
          <div className="text-center py-4"><div className="spinner-border" /></div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>{t('admin.reservationCode')}</th>
                  <th>{t('admin.guest')}</th>
                  <th>{t('admin.dateTime')}</th>
                  <th>{t('admin.guests')}</th>
                  <th>{t('admin.deposit')}</th>
                  <th>{t('common.status')}</th>
                  <th className="text-end">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {(data?.data || []).map((r) => (
                  <tr key={r.id}>
                    <td className="fw-bold">{r.reservation_code}</td>
                    <td>
                      <div>{r.customer_name}</div>
                      <small className="text-muted">{r.customer_email} &bull; {r.customer_phone}</small>
                    </td>
                    <td>{new Date(`${r.reservation_date}T12:00:00`).toLocaleDateString(i18n.language)} {r.reservation_time}</td>
                    <td>{r.guests_count}</td>
                    <td>{new Intl.NumberFormat(i18n.language, { style: 'currency', currency: 'EUR' }).format(Number(r.deposit_amount) || 0)} ({t(`admin.paymentStatuses.${r.deposit_status}`)})</td>
                    <td><span className="badge bg-light text-dark border">{t(`admin.reservationStatuses.${r.status}`)}</span></td>
                    <td className="text-end">
                      <div className="btn-group btn-group-sm">
                        <button className="btn btn-outline-success" onClick={() => updateMutation.mutate({ id: r.id, status: 'confirmed' })}>{t('admin.confirm')}</button>
                        <button className="btn btn-outline-danger" onClick={() => updateMutation.mutate({ id: r.id, status: 'rejected' })}>{t('admin.reject')}</button>
                        <button className="btn btn-outline-dark" onClick={() => updateMutation.mutate({ id: r.id, status: 'completed' })}>{t('admin.completed')}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
