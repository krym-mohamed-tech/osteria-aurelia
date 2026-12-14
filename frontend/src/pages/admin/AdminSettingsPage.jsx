import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import api from '../../api/client';

export default function AdminSettingsPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({});

  const { data } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: async () => (await api.get('/admin/settings')).data.settings,
  });

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: async () => (await api.put('/admin/settings', { settings: form })).data,
    onSuccess: () => {
      toast.success(t('admin.settingsSaved'));
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
      queryClient.invalidateQueries({ queryKey: ['public-settings'] });
    },
  });

  return (
    <div>
      <h2 className="mb-4">{t('admin.settings')}</h2>
      <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate(); }} className="oa-card p-4">
        <div className="row g-3">
          <div className="col-md-4"><label className="form-label small fw-semibold">{t('admin.restaurantName')}</label><input className="form-control" value={form.restaurant_name || ''} onChange={(e) => setForm({ ...form, restaurant_name: e.target.value })} /></div>
          <div className="col-md-4"><label className="form-label small fw-semibold">{t('admin.restaurantEmail')}</label><input className="form-control" value={form.restaurant_email || ''} onChange={(e) => setForm({ ...form, restaurant_email: e.target.value })} /></div>
          <div className="col-md-4"><label className="form-label small fw-semibold">{t('admin.phone')}</label><input className="form-control" value={form.restaurant_phone || ''} onChange={(e) => setForm({ ...form, restaurant_phone: e.target.value })} /></div>
          <div className="col-md-12"><label className="form-label small fw-semibold">{t('admin.address')}</label><input className="form-control" value={form.restaurant_address || ''} onChange={(e) => setForm({ ...form, restaurant_address: e.target.value })} /></div>

          <hr className="my-2" />
          <div className="col-md-3"><label className="form-label small fw-semibold">{t('admin.deliveryFee')}</label><input type="number" step="0.01" className="form-control" value={form.delivery_fee ?? ''} onChange={(e) => setForm({ ...form, delivery_fee: e.target.value })} /></div>
          <div className="col-md-3"><label className="form-label small fw-semibold">{t('admin.freeDeliveryThreshold')}</label><input type="number" step="0.01" className="form-control" value={form.free_delivery_threshold ?? ''} onChange={(e) => setForm({ ...form, free_delivery_threshold: e.target.value })} /></div>
          <div className="col-md-3"><label className="form-label small fw-semibold">{t('admin.reservationDeposit')}</label><input type="number" step="0.01" className="form-control" value={form.reservation_deposit_amount ?? ''} onChange={(e) => setForm({ ...form, reservation_deposit_amount: e.target.value })} /></div>
          <div className="col-md-3"><label className="form-label small fw-semibold">{t('admin.maxCapacityPerSlot')}</label><input type="number" className="form-control" value={form.reservation_max_capacity_per_slot ?? ''} onChange={(e) => setForm({ ...form, reservation_max_capacity_per_slot: e.target.value })} /></div>

          <div className="col-md-6"><label className="form-label small fw-semibold">{t('admin.refundPolicyItalian')}</label><input className="form-control" value={form.reservation_refund_policy_it || ''} onChange={(e) => setForm({ ...form, reservation_refund_policy_it: e.target.value })} /></div>
          <div className="col-md-6"><label className="form-label small fw-semibold">{t('admin.refundPolicyEnglish')}</label><input className="form-control" value={form.reservation_refund_policy_en || ''} onChange={(e) => setForm({ ...form, reservation_refund_policy_en: e.target.value })} /></div>

          <div className="col-12 mt-3">
            <button type="submit" disabled={saveMutation.isPending} className="btn btn-aurelia px-4">
              {t('common.save')}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
