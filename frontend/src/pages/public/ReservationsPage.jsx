import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Users, Clock, CheckCircle2, Info } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import StripePaymentForm from '../../components/common/StripePaymentForm';

export default function ReservationsPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { settings } = useSettings();
  const isIt = i18n.language !== 'en';

  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [guests, setGuests] = useState(2);
  const [selectedTime, setSelectedTime] = useState('');
  const [form, setForm] = useState({
    customer_name: user?.name || '',
    customer_email: user?.email || '',
    customer_phone: user?.phone || '',
    special_requests: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [stripeSession, setStripeSession] = useState(null);
  const [confirmedRes, setConfirmedRes] = useState(null);

  const { data: availability, isLoading } = useQuery({
    queryKey: ['reservation-availability', date, guests],
    enabled: !!date,
    queryFn: async () => (await api.get(`/reservations/availability?date=${date}&guests=${guests}`)).data,
  });

  const depositAmount = Number(availability?.deposit_amount ?? 0);
  const refundPolicy = isIt ? settings.reservation_refund_policy_it : settings.reservation_refund_policy_en;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTime) {
      toast.error(t('reservations.timeSlot'));
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/reservations', {
        ...form,
        reservation_date: date,
        reservation_time: selectedTime,
        guests_count: guests,
        payment_method: 'stripe_card',
      });

      if (data.client_secret) {
        setStripeSession({
          reservation: data.reservation,
          clientSecret: data.client_secret,
          paymentIntentId: data.payment_intent_id,
        });
      } else {
        setConfirmedRes(data.reservation);
      }
    } catch (err) {
      toast.error(err.response?.data?.errors?.reservation_time?.[0] || err.response?.data?.message || 'Reservation error');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedRes) {
    return (
      <div className="container py-5 my-4 text-center">
        <div className="oa-card p-5 mx-auto" style={{ maxWidth: 560 }}>
          <CheckCircle2 size={54} className="text-success mx-auto mb-3" />
          <h2 className="mb-2">{t('reservations.successTitle')}</h2>
          <p className="text-muted mb-4">
            {confirmedRes.reservation_date} &bull; {confirmedRes.reservation_time} &bull; {confirmedRes.guests_count} {t('reservations.guests')}
          </p>
          <div className="p-3 rounded-3 bg-light mb-3">
            <div className="small text-muted">{t('reservations.code')}</div>
            <div className="fs-4 fw-bold">{confirmedRes.reservation_code}</div>
          </div>
          <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill">
            {confirmedRes.status.toUpperCase()}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5" style={{ maxWidth: 920 }}>
      <div className="text-center mb-5">
        <span className="oa-section-eyebrow">Osteria Aurelia</span>
        <h1 className="display-4 mt-1">{t('reservations.title')}</h1>
        <p className="text-muted mx-auto" style={{ maxWidth: 560 }}>{t('reservations.subtitle')}</p>
      </div>

      {stripeSession ? (
        <div className="oa-card p-4 p-lg-5 mx-auto" style={{ maxWidth: 580 }}>
          <h4 className="mb-3">{t('reservations.depositRequired')} — #{stripeSession.reservation.reservation_code}</h4>
          <StripePaymentForm
            clientSecret={stripeSession.clientSecret}
            paymentIntentId={stripeSession.paymentIntentId}
            amount={stripeSession.reservation.deposit_amount}
            onSuccess={() => {
              setConfirmedRes({ ...stripeSession.reservation, status: 'confirmed' });
              setStripeSession(null);
            }}
          />
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="oa-card p-4 p-lg-5">
          <div className="row g-4 mb-4">
            <div className="col-md-6">
              <label className="form-label fw-semibold d-flex align-items-center gap-2">
                <Calendar size={16} /> {t('reservations.date')}
              </label>
              <input
                type="date"
                min={today}
                className="form-control"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setSelectedTime('');
                }}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label fw-semibold d-flex align-items-center gap-2">
                <Users size={16} /> {t('reservations.guests')}
              </label>
              <select
                className="form-select"
                value={guests}
                onChange={(e) => {
                  setGuests(Number(e.target.value));
                  setSelectedTime('');
                }}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Time Slots */}
          <div className="mb-4">
            <label className="form-label fw-semibold d-flex align-items-center gap-2 mb-3">
              <Clock size={16} /> {t('reservations.timeSlot')}
            </label>
            {isLoading ? (
              <div className="spinner-border spinner-border-sm" />
            ) : (
              <div className="d-flex flex-wrap gap-2">
                {(availability?.slots || []).map((slot) => (
                  <button
                    type="button"
                    key={slot.time}
                    disabled={!slot.is_available}
                    onClick={() => setSelectedTime(slot.time)}
                    className={`btn rounded-pill px-3 py-2 ${
                      selectedTime === slot.time
                        ? 'btn-aurelia'
                        : slot.is_available
                        ? 'btn-outline-secondary'
                        : 'btn-light text-muted text-decoration-line-through'
                    }`}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Customer Details */}
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <label className="form-label small fw-semibold">{t('reservations.customerName')}</label>
              <input
                type="text"
                className="form-control"
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">{t('reservations.customerEmail')}</label>
              <input
                type="email"
                className="form-control"
                value={form.customer_email}
                onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">{t('reservations.customerPhone')}</label>
              <input
                type="tel"
                className="form-control"
                value={form.customer_phone}
                onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                required
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold">{t('reservations.specialRequests')}</label>
              <textarea
                className="form-control"
                rows="2"
                value={form.special_requests}
                onChange={(e) => setForm({ ...form, special_requests: e.target.value })}
              />
            </div>
          </div>

          {depositAmount > 0 && (
            <div className="p-3 rounded-3 mb-4 d-flex align-items-start gap-3" style={{ backgroundColor: 'var(--oa-surface-warm)' }}>
              <Info size={20} color="#B85D3B" className="mt-1 flex-shrink-0" />
              <div className="small">
                <div className="fw-bold mb-1">
                  {t('reservations.depositRequired')}: €{depositAmount.toFixed(2)}
                </div>
                {refundPolicy && <div className="text-muted">{refundPolicy}</div>}
              </div>
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn btn-aurelia btn-lg w-100 py-3">
            {submitting
              ? t('common.loading')
              : depositAmount > 0
              ? `${t('reservations.confirmReservation')} (€${depositAmount.toFixed(2)})`
              : t('reservations.confirmFree')}
          </button>
        </form>
      )}
    </div>
  );
}
