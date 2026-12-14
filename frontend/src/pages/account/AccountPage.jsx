import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { User, MapPin, ShoppingBag, CalendarClock, Star, Trash2, Check } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

export default function AccountPage() {
  const { t } = useTranslation();
  const { user, refreshUser } = useAuth();
  const { localized } = useSettings();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState('profile');
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '', locale: user?.locale || 'it' });
  const [newAddr, setNewAddr] = useState({
    label: 'Casa', recipient_name: user?.name || '', phone: user?.phone || '',
    street_line_1: '', city: 'Roma', postal_code: '', delivery_notes: '',
  });

  const { data: addresses = [] } = useQuery({
    queryKey: ['addresses'],
    queryFn: async () => (await api.get('/addresses')).data.addresses,
  });

  const { data: ordersRes } = useQuery({
    queryKey: ['my-orders'],
    queryFn: async () => (await api.get('/orders')).data,
  });

  const { data: reservationsRes } = useQuery({
    queryKey: ['my-reservations'],
    queryFn: async () => (await api.get('/reservations')).data,
  });

  const { data: myReviews = [] } = useQuery({
    queryKey: ['my-reviews'],
    queryFn: async () => (await api.get('/reviews/my')).data.reviews,
  });

  const updateProfileMutation = useMutation({
    mutationFn: async () => (await api.put('/auth/profile', profile)).data,
    onSuccess: (res) => {
      toast.success(res.message);
      refreshUser();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Error'),
  });

  const addAddressMutation = useMutation({
    mutationFn: async () => (await api.post('/addresses', newAddr)).data,
    onSuccess: () => {
      toast.success('Indirizzo aggiunto');
      setNewAddr({ label: 'Casa', recipient_name: user?.name || '', phone: user?.phone || '', street_line_1: '', city: 'Roma', postal_code: '', delivery_notes: '' });
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
    },
  });

  const deleteAddressMutation = useMutation({
    mutationFn: async (id) => (await api.delete(`/addresses/${id}`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['addresses'] }),
  });

  const setDefaultMutation = useMutation({
    mutationFn: async (id) => (await api.post(`/addresses/${id}/default`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['addresses'] }),
  });

  const cancelReservationMutation = useMutation({
    mutationFn: async (code) => (await api.post(`/reservations/${code}/cancel`)).data,
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ['my-reservations'] });
    },
  });

  const resendVerify = async () => {
    try {
      const { data } = await api.post('/auth/email/verification-notification');
      toast.success(data.message);
    } catch {
      toast.error('Error');
    }
  };

  return (
    <div className="container py-5">
      <h1 className="display-5 mb-4">{t('account.title')}</h1>

      {!user?.email_verified_at && (
        <div className="alert alert-warning d-flex justify-content-between align-items-center mb-4">
          <span>{t('account.verifyBanner')}</span>
          <button type="button" onClick={resendVerify} className="btn btn-sm btn-dark">
            {t('account.resendVerify')}
          </button>
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-3">
          <div className="oa-card p-3 d-flex flex-column gap-1">
            {[
              { id: 'profile', icon: User, label: t('account.profile') },
              { id: 'addresses', icon: MapPin, label: t('account.addresses') },
              { id: 'orders', icon: ShoppingBag, label: t('account.orders') },
              { id: 'reservations', icon: CalendarClock, label: t('account.reservations') },
              { id: 'reviews', icon: Star, label: t('account.reviews') },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`btn text-start d-flex align-items-center gap-2 py-2 px-3 rounded-3 ${
                    tab === item.id ? 'btn-aurelia' : 'btn-light bg-transparent border-0'
                  }`}
                >
                  <Icon size={17} /> {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="col-lg-9">
          {tab === 'profile' && (
            <div className="oa-card p-4">
              <h4 className="mb-3">{t('account.profile')}</h4>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateProfileMutation.mutate();
                }}
                className="row g-3"
              >
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">{t('auth.name')}</label>
                  <input className="form-control" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">{t('auth.phone')}</label>
                  <input className="form-control" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">{t('auth.email')}</label>
                  <input className="form-control" value={user?.email || ''} disabled />
                </div>
                <div className="col-12">
                  <button type="submit" className="btn btn-aurelia">{t('common.save')}</button>
                </div>
              </form>
            </div>
          )}

          {tab === 'addresses' && (
            <div className="d-flex flex-column gap-4">
              <div className="oa-card p-4">
                <h4 className="mb-3">{t('account.addresses')}</h4>
                <div className="d-flex flex-column gap-2">
                  {addresses.map((a) => (
                    <div key={a.id} className="p-3 border rounded-3 d-flex justify-content-between align-items-center">
                      <div>
                        <strong>{a.label}</strong> {a.is_default && <span className="badge bg-success ms-2">Default</span>}
                        <div className="small text-muted">{a.recipient_name} &bull; {a.phone}</div>
                        <div className="small">{a.street_line_1}, {a.postal_code} {a.city}</div>
                      </div>
                      <div className="d-flex gap-2">
                        {!a.is_default && (
                          <button className="btn btn-sm btn-outline-secondary" onClick={() => setDefaultMutation.mutate(a.id)}>
                            <Check size={14} />
                          </button>
                        )}
                        <button className="btn btn-sm btn-outline-danger" onClick={() => deleteAddressMutation.mutate(a.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="oa-card p-4">
                <h5 className="mb-3">{t('checkout.addNewAddress')}</h5>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addAddressMutation.mutate();
                  }}
                  className="row g-2"
                >
                  <div className="col-md-4"><input className="form-control" placeholder="Label" value={newAddr.label} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} required /></div>
                  <div className="col-md-4"><input className="form-control" placeholder="Nome" value={newAddr.recipient_name} onChange={(e) => setNewAddr({ ...newAddr, recipient_name: e.target.value })} required /></div>
                  <div className="col-md-4"><input className="form-control" placeholder="Telefono" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} required /></div>
                  <div className="col-md-6"><input className="form-control" placeholder="Via / Indirizzo" value={newAddr.street_line_1} onChange={(e) => setNewAddr({ ...newAddr, street_line_1: e.target.value })} required /></div>
                  <div className="col-md-3"><input className="form-control" placeholder="CAP" value={newAddr.postal_code} onChange={(e) => setNewAddr({ ...newAddr, postal_code: e.target.value })} required /></div>
                  <div className="col-md-3"><input className="form-control" placeholder="Città" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} required /></div>
                  <div className="col-12 mt-3"><button type="submit" className="btn btn-aurelia btn-sm">{t('common.save')}</button></div>
                </form>
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="oa-card p-4">
              <h4 className="mb-3">{t('account.orders')}</h4>
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>{t('common.date')}</th>
                      <th>{t('common.status')}</th>
                      <th className="text-end">{t('common.total')}</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {(ordersRes?.data || []).map((o) => (
                      <tr key={o.id}>
                        <td className="fw-bold">{o.order_number}</td>
                        <td className="small text-muted">{new Date(o.created_at).toLocaleDateString()}</td>
                        <td><span className="badge bg-secondary-subtle text-dark">{t(`orderStatus.${o.status}`)}</span></td>
                        <td className="text-end fw-bold">€{Number(o.total).toFixed(2)}</td>
                        <td className="text-end">
                          <Link to={`/track-order?number=${o.order_number}`} className="btn btn-sm btn-aurelia-outline">
                            {t('common.viewDetails')}
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'reservations' && (
            <div className="oa-card p-4">
              <h4 className="mb-3">{t('account.reservations')}</h4>
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>{t('reservations.date')}</th>
                      <th>{t('reservations.guests')}</th>
                      <th>{t('common.status')}</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {(reservationsRes?.data || []).map((r) => (
                      <tr key={r.id}>
                        <td className="fw-bold">{r.reservation_code}</td>
                        <td>{r.reservation_date} {r.reservation_time}</td>
                        <td>{r.guests_count}</td>
                        <td><span className="badge bg-light text-dark border">{r.status.toUpperCase()}</span></td>
                        <td className="text-end">
                          {['pending', 'confirmed'].includes(r.status) && (
                            <button
                              type="button"
                              onClick={() => cancelReservationMutation.mutate(r.reservation_code)}
                              className="btn btn-sm btn-outline-danger"
                            >
                              {t('common.cancel')}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'reviews' && (
            <div className="oa-card p-4">
              <h4 className="mb-3">{t('account.reviews')}</h4>
              <div className="d-flex flex-column gap-3">
                {myReviews.map((rev) => (
                  <div key={rev.id} className="p-3 border rounded-3">
                    <div className="d-flex justify-content-between">
                      <strong>{localized(rev.product, 'name')}</strong>
                      <span className="badge bg-light text-dark border">{rev.is_approved ? 'Approved' : 'Pending'}</span>
                    </div>
                    <div className="small text-warning my-1">{'★'.repeat(rev.rating)}</div>
                    <p className="small text-muted mb-0">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
