import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import api from '../../api/client';

const STATUSES = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled'];

export default function AdminOrdersPage() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [note, setNote] = useState('');
  const formatCurrency = (value) => new Intl.NumberFormat(i18n.language, {
    style: 'currency',
    currency: 'EUR',
  }).format(Number(value) || 0);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', statusFilter, search],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      if (search) params.set('search', search);
      return (await api.get(`/admin/orders?${params.toString()}`)).data;
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, payment_status, noteText }) =>
      (await api.post(`/admin/orders/${id}/status`, { status, payment_status, note: noteText })).data,
    onSuccess: (res) => {
      toast.success(t('admin.orderUpdated'));
      setSelectedOrder(res.order);
      setNote('');
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || t('common.error')),
  });

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <h2 className="mb-0">{t('admin.orders')}</h2>
        <div className="d-flex gap-2">
          <input
            className="form-control form-control-sm"
            placeholder={t('common.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="form-select form-select-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">{t('common.all')}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{t(`orderStatus.${s}`)}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="row g-4">
        <div className={selectedOrder ? 'col-lg-7' : 'col-12'}>
          <div className="oa-card p-3">
            {isLoading ? (
              <div className="text-center py-4"><div className="spinner-border" /></div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>{t('admin.customer')}</th>
                      <th>{t('admin.orderType')}</th>
                      <th>{t('common.status')}</th>
                      <th>{t('admin.payment')}</th>
                      <th className="text-end">{t('common.total')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.data || []).map((o) => (
                      <tr
                        key={o.id}
                        onClick={() => setSelectedOrder(o)}
                        style={{ cursor: 'pointer' }}
                        className={selectedOrder?.id === o.id ? 'table-active' : ''}
                      >
                        <td className="fw-bold">{o.order_number}</td>
                        <td>
                          <div>{o.user?.name}</div>
                          <small className="text-muted">{o.user?.email}</small>
                        </td>
                        <td>{t(`checkout.${o.order_type}`, { defaultValue: o.order_type })}</td>
                        <td><span className="badge bg-light text-dark border">{t(`orderStatus.${o.status}`)}</span></td>
                        <td className="small">{t(`admin.paymentStatuses.${o.payment_status}`)}</td>
                        <td className="text-end fw-bold">{formatCurrency(o.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {selectedOrder && (
          <div className="col-lg-5">
            <div className="oa-card p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="mb-0">#{selectedOrder.order_number}</h5>
                <button className="btn btn-sm btn-close" onClick={() => setSelectedOrder(null)} />
              </div>

              <div className="mb-3 small">
                <div><strong>{t('admin.customer')}:</strong> {selectedOrder.user?.name} ({selectedOrder.user?.phone})</div>
                <div><strong>{t('admin.paymentMethod')}:</strong> {t(`admin.paymentMethods.${selectedOrder.payment_method}`)} ({t(`admin.paymentStatuses.${selectedOrder.payment_status}`)})</div>
                {selectedOrder.delivery_address_snapshot && (
                  <div>
                    <strong>{t('admin.address')}:</strong> {selectedOrder.delivery_address_snapshot.street_line_1}, {selectedOrder.delivery_address_snapshot.city}
                  </div>
                )}
              </div>

              <ul className="list-group list-group-flush mb-3 small">
                {selectedOrder.items?.map((it) => (
                  <li key={it.id} className="list-group-item d-flex justify-content-between px-0">
                    <span>{it.quantity}x {i18n.language === 'en' ? it.product_name_en : it.product_name_it}</span>
                      <span>{formatCurrency(it.line_total)}</span>
                  </li>
                ))}
              </ul>

              <div className="mb-3">
                <label className="form-label small fw-semibold">{t('admin.staffNote')}</label>
                <input className="form-control form-control-sm" value={note} onChange={(e) => setNote(e.target.value)} />
              </div>

              <div className="d-flex flex-wrap gap-2">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={updateStatusMutation.isPending}
                    onClick={() => updateStatusMutation.mutate({ id: selectedOrder.id, status: s, noteText: note })}
                    className={`btn btn-sm ${selectedOrder.status === s ? 'btn-aurelia' : 'btn-outline-secondary'}`}
                  >
                    {t(`orderStatus.${s}`)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
