import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PackageCheck, Clock, XCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

export default function OrderTrackingPage() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const { localized } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const [orderNumberInput, setOrderNumberInput] = useState(searchParams.get('number') || '');
  const activeNumber = searchParams.get('number') || '';

  const { data: order, isLoading, error } = useQuery({
    queryKey: ['track-order', activeNumber],
    enabled: !!activeNumber && isAuthenticated,
    queryFn: async () => (await api.get(`/orders/${activeNumber}/track`)).data.order,
    refetchInterval: 15000,
  });

  const cancelMutation = useMutation({
    mutationFn: async () => (await api.post(`/orders/${order.order_number}/cancel`)).data,
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ['track-order', activeNumber] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Cannot cancel order');
    },
  });

  const handleSearch = (e) => {
    e.preventDefault();
    if (orderNumberInput.trim()) {
      setSearchParams({ number: orderNumberInput.trim().toUpperCase() });
    }
  };

  const canCancel = order && ['pending', 'confirmed'].includes(order.status);

  return (
    <div className="container py-5" style={{ maxWidth: 820 }}>
      <div className="text-center mb-4">
        <h1 className="display-5">{t('tracking.title')}</h1>
      </div>

      <form onSubmit={handleSearch} className="oa-card p-3 mb-4 d-flex gap-2">
        <input
          type="text"
          className="form-control"
          placeholder={t('tracking.enterNumber')}
          value={orderNumberInput}
          onChange={(e) => setOrderNumberInput(e.target.value)}
        />
        <button type="submit" className="btn btn-aurelia px-4">{t('tracking.trackBtn')}</button>
      </form>

      {!isAuthenticated && (
        <div className="alert alert-info">{t('cart.loginRequired')}</div>
      )}

      {isLoading && <div className="text-center py-4"><div className="spinner-border" /></div>}
      {error && <div className="alert alert-danger">{error.response?.data?.message || 'Order not found'}</div>}

      {order && (
        <div className="oa-card p-4 p-lg-5">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 border-bottom mb-4">
            <div>
              <div className="small text-muted">#{order.order_number}</div>
              <h3 className="mb-0">{t(`orderStatus.${order.status}`)}</h3>
            </div>
            <div className="d-flex align-items-center gap-2">
              {canCancel ? (
                <button
                  type="button"
                  onClick={() => cancelMutation.mutate()}
                  disabled={cancelMutation.isPending}
                  className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-1"
                >
                  <XCircle size={15} /> {t('tracking.cancelOrder')}
                </button>
              ) : (
                order.status !== 'cancelled' && order.status !== 'completed' && (
                  <span className="small text-muted">{t('tracking.cancelBlocked')}</span>
                )
              )}
            </div>
          </div>

          <h5 className="mb-3 d-flex align-items-center gap-2"><Clock size={18} /> {t('tracking.history')}</h5>
          <div className="d-flex flex-column gap-3 mb-4">
            {order.status_histories?.map((h) => (
              <div key={h.id} className="d-flex align-items-start gap-3">
                <PackageCheck size={18} color="#B85D3B" className="mt-1 flex-shrink-0" />
                <div>
                  <div className="fw-semibold">{t(`orderStatus.${h.to_status}`)}</div>
                  <div className="small text-muted">
                    {new Date(h.created_at).toLocaleString()} {h.note ? `— ${h.note}` : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <h5 className="mb-3">{t('checkout.orderSummary')}</h5>
          <div className="table-responsive">
            <table className="table table-sm">
              <tbody>
                {order.items?.map((item) => (
                  <tr key={item.id}>
                    <td>{item.quantity}x {localized(item, 'product_name')}</td>
                    <td className="text-end">€{Number(item.line_total).toFixed(2)}</td>
                  </tr>
                ))}
                <tr>
                  <td className="fw-bold">{t('common.total')}</td>
                  <td className="text-end fw-bold">€{Number(order.total).toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
