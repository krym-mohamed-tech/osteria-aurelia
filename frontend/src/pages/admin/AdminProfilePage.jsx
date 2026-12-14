import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function AdminProfilePage() {
  const { t } = useTranslation();
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    current_password: '',
    password: '',
    password_confirmation: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/auth/profile', form);
      toast.success(data.message);
      refreshUser();
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    }
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <h2 className="mb-4">{t('admin.profile')}</h2>
      <form onSubmit={handleSubmit} className="oa-card p-4 d-flex flex-column gap-3">
        <div><label className="form-label small fw-semibold">{t('auth.name')}</label><input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
        <div><label className="form-label small fw-semibold">{t('auth.phone')}</label><input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        <hr />
        <div><label className="form-label small fw-semibold">{t('admin.currentPassword')}</label><input type="password" className="form-control" value={form.current_password} onChange={(e) => setForm({ ...form, current_password: e.target.value })} /></div>
        <div><label className="form-label small fw-semibold">{t('admin.newPassword')}</label><input type="password" className="form-control" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
        <div><label className="form-label small fw-semibold">{t('auth.passwordConfirm')}</label><input type="password" className="form-control" value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} /></div>
        <button type="submit" className="btn btn-aurelia align-self-start px-4">{t('common.save')}</button>
      </form>
    </div>
  );
}
