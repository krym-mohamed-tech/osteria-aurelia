import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../api/client';

export default function AdminCouponsPage() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    code: '', type: 'percentage', value: 10, min_order_amount: 0, usage_limit: '', expires_at: '', is_active: true,
  });
  const formatCurrency = (value) => new Intl.NumberFormat(i18n.language, {
    style: 'currency',
    currency: 'EUR',
  }).format(Number(value) || 0);

  const { data: coupons = [] } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: async () => (await api.get('/admin/coupons')).data.coupons,
  });

  const createMutation = useMutation({
    mutationFn: async () => (await api.post('/admin/coupons', { ...form, usage_limit: form.usage_limit || null, expires_at: form.expires_at || null })).data,
    onSuccess: () => {
      toast.success(t('admin.couponCreated'));
      setForm({ code: '', type: 'percentage', value: 10, min_order_amount: 0, usage_limit: '', expires_at: '', is_active: true });
      queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || t('common.error')),
  });

  const toggleMutation = useMutation({
    mutationFn: async (c) => (await api.put(`/admin/coupons/${c.id}`, { ...c, is_active: !c.is_active })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-coupons'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => (await api.delete(`/admin/coupons/${id}`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-coupons'] }),
  });

  return (
    <div>
      <h2 className="mb-4">{t('admin.coupons')}</h2>

      <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(); }} className="oa-card p-4 mb-4">
        <div className="row g-2 align-items-end">
          <div className="col-md-2"><label className="form-label small">{t('admin.couponCode')}</label><input className="form-control" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required /></div>
          <div className="col-md-2">
            <label className="form-label small">{t('admin.type')}</label>
            <select className="form-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="percentage">%</option>
              <option value="fixed">{t('admin.fixed')}</option>
            </select>
          </div>
          <div className="col-md-2"><label className="form-label small">{t('admin.value')}</label><input type="number" step="0.01" className="form-control" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} required /></div>
          <div className="col-md-2"><label className="form-label small">{t('admin.minOrder')}</label><input type="number" step="0.01" className="form-control" value={form.min_order_amount} onChange={(e) => setForm({ ...form, min_order_amount: e.target.value })} /></div>
          <div className="col-md-2"><label className="form-label small">{t('admin.expiry')}</label><input type="date" className="form-control" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} /></div>
          <div className="col-md-2"><button type="submit" className="btn btn-aurelia w-100">{t('common.create')}</button></div>
        </div>
      </form>

      <div className="oa-card p-3">
        <table className="table align-middle mb-0">
          <thead>
            <tr><th>{t('admin.couponCode')}</th><th>{t('admin.discount')}</th><th>{t('admin.minimum')}</th><th>{t('admin.usages')}</th><th>{t('common.status')}</th><th className="text-end">{t('common.actions')}</th></tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="fw-bold">{c.code}</td>
                <td>{c.type === 'percentage' ? `${c.value}%` : formatCurrency(c.value)}</td>
                <td>{formatCurrency(c.min_order_amount)}</td>
                <td>{c.used_count} / {c.usage_limit ?? '∞'}</td>
                <td>
                  <button className={`btn btn-sm ${c.is_active ? 'btn-success' : 'btn-secondary'}`} onClick={() => toggleMutation.mutate(c)}>
                    {c.is_active ? t('admin.active') : t('admin.inactive')}
                  </button>
                </td>
                <td className="text-end">
                  <button className="btn btn-sm btn-outline-danger" onClick={() => deleteMutation.mutate(c.id)}><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
