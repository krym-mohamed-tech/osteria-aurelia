import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, MapPin, Plus, Truck, Store } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../api/client';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';
import StripePaymentForm from '../../components/common/StripePaymentForm';

export default function CheckoutPage() {
  const { t } = useTranslation();
  const { items, coupon, setCoupon, clearCart } = useCart();
  const { localized } = useSettings();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [orderType, setOrderType] = useState('delivery');
  const [addressId, setAddressId] = useState(null);
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: 'Casa', recipient_name: '', phone: '', street_line_1: '', city: 'Roma', postal_code: '', delivery_notes: '',
  });
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledAt, setScheduledAt] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('stripe_card');
  const [customerNotes, setCustomerNotes] = useState('');
  const [couponInput, setCouponInput] = useState(coupon?.code || '');
  const [submitting, setSubmitting] = useState(false);
  const [stripeSession, setStripeSession] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const { data: addresses = [] } = useQuery({
    queryKey: ['addresses'],
    queryFn: async () => (await api.get('/addresses')).data.addresses,
  });

  useEffect(() => {
    if (addresses.length > 0 && !addressId) {
      const def = addresses.find((a) => a.is_default) || addresses[0];
      setAddressId(def.id);
    }
  }, [addresses, addressId]);

  useEffect(() => {
    if (orderType === 'delivery' && paymentMethod === 'cash_on_pickup') {
      setPaymentMethod('cash_on_delivery');
    } else if (orderType === 'pickup' && paymentMethod === 'cash_on_delivery') {
      setPaymentMethod('cash_on_pickup');
    }
  }, [orderType, paymentMethod]);

  const { data: preview } = useQuery({
    queryKey: ['order-preview', items, orderType, coupon?.code],
    enabled: items.length > 0,
    queryFn: async () => {
      const res = await api.post('/orders/preview', {
        order_type: orderType,
        coupon_code: coupon?.code || null,
        items: items.map((i) => ({
          product_id: i.product_id,
          quantity: i.quantity,
          option_value_ids: i.option_value_ids,
          special_instructions: i.special_instructions,
        })),
      });
      return res.data;
    },
  });

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/addresses', { ...newAddr, is_default: true });
      await queryClient.invalidateQueries({ queryKey: ['addresses'] });
      setAddressId(data.address.id);
      setShowNewAddress(false);
      toast.success('Indirizzo salvato');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving address');
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    try {
      const { data } = await api.post('/coupons/validate', {
        code: couponInput.trim(),
        subtotal: preview?.subtotal || 0,
      });
      setCoupon(data.coupon);
      toast.success(`Coupon ${data.coupon.code} applied`);
    } catch (err) {
      toast.error(err.response?.data?.errors?.coupon_code?.[0] || 'Invalid coupon');
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (orderType === 'delivery' && !addressId) {
      toast.error(t('checkout.deliveryAddress'));
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/orders', {
        order_type: orderType,
        payment_method: paymentMethod,
        address_id: orderType === 'delivery' ? addressId : null,
        coupon_code: coupon?.code || null,
        is_scheduled: isScheduled,
        scheduled_at: isScheduled ? scheduledAt : null,
        customer_notes: customerNotes,
        items: items.map((i) => ({
          product_id: i.product_id,
          quantity: i.quantity,
          option_value_ids: i.option_value_ids,
          special_instructions: i.special_instructions,
        })),
      });

      if (data.client_secret) {
        setStripeSession({
          order: data.order,
          clientSecret: data.client_secret,
          paymentIntentId: data.payment_intent_id,
        });
      } else {
        clearCart();
        setConfirmedOrder(data.order);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout error');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="container py-5 my-4 text-center">
        <div className="oa-card p-5 mx-auto" style={{ maxWidth: 620 }}>
          <CheckCircle2 size={56} className="text-success mx-auto mb-3" />
          <h2 className="mb-2">{t('checkout.successTitle')}</h2>
          <p className="text-muted mb-4">{t('checkout.successSubtitle')}</p>
          <div className="p-3 rounded-3 bg-light mb-4">
            <div className="small text-muted">Order Number</div>
            <div className="fs-4 fw-bold">{confirmedOrder.order_number}</div>
          </div>
          <div className="d-flex justify-content-center gap-3">
            <Link to={`/track-order?number=${confirmedOrder.order_number}`} className="btn btn-aurelia">
              {t('nav.trackOrder')}
            </Link>
            <Link to="/account" className="btn btn-aurelia-outline">{t('nav.account')}</Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0 && !stripeSession) {
    return (
      <div className="container py-5 text-center">
        <p>{t('cart.empty')}</p>
        <Link to="/menu" className="btn btn-aurelia">{t('cart.browseMenu')}</Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h1 className="display-5 mb-4">{t('checkout.title')}</h1>

      <div className="row g-4">
        <div className="col-lg-8">
          {stripeSession ? (
            <div className="oa-card p-4 p-lg-5">
              <h4 className="mb-3">{t('checkout.paymentMethod')} — #{stripeSession.order.order_number}</h4>
              <StripePaymentForm
                clientSecret={stripeSession.clientSecret}
                paymentIntentId={stripeSession.paymentIntentId}
                amount={stripeSession.order.total}
                onSuccess={() => {
                  clearCart();
                  setConfirmedOrder(stripeSession.order);
                  setStripeSession(null);
                }}
              />
            </div>
          ) : (
            <form onSubmit={handlePlaceOrder} className="d-flex flex-column gap-4">
              {/* Order Type */}
              <div className="oa-card p-4">
                <h5 className="mb-3">{t('checkout.orderType')}</h5>
                <div className="row g-3">
                  <div className="col-6">
                    <button
                      type="button"
                      onClick={() => setOrderType('delivery')}
                      className={`btn w-100 py-3 d-flex align-items-center justify-content-center gap-2 ${
                        orderType === 'delivery' ? 'btn-aurelia' : 'btn-outline-secondary'
                      }`}
                    >
                      <Truck size={18} /> {t('checkout.delivery')}
                    </button>
                  </div>
                  <div className="col-6">
                    <button
                      type="button"
                      onClick={() => setOrderType('pickup')}
                      className={`btn w-100 py-3 d-flex align-items-center justify-content-center gap-2 ${
                        orderType === 'pickup' ? 'btn-aurelia' : 'btn-outline-secondary'
                      }`}
                    >
                      <Store size={18} /> {t('checkout.pickup')}
                    </button>
                  </div>
                </div>
              </div>

              {/* Delivery Address */}
              {orderType === 'delivery' && (
                <div className="oa-card p-4">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="mb-0 d-flex align-items-center gap-2">
                      <MapPin size={18} /> {t('checkout.deliveryAddress')}
                    </h5>
                    <button
                      type="button"
                      className="btn btn-sm btn-aurelia-outline d-inline-flex align-items-center gap-1"
                      onClick={() => setShowNewAddress(!showNewAddress)}
                    >
                      <Plus size={14} /> {t('checkout.addNewAddress')}
                    </button>
                  </div>

                  {addresses.length > 0 && (
                    <div className="d-flex flex-column gap-2 mb-3">
                      {addresses.map((addr) => (
                        <label key={addr.id} className="p-3 border rounded-3 d-flex align-items-start gap-3 cursor-pointer">
                          <input
                            type="radio"
                            name="address_id"
                            checked={addressId === addr.id}
                            onChange={() => setAddressId(addr.id)}
                            className="form-check-input mt-1"
                          />
                          <div>
                            <strong>{addr.label}</strong> — {addr.recipient_name} ({addr.phone})
                            <div className="small text-muted">
                              {addr.street_line_1}, {addr.postal_code} {addr.city}
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}

                  {showNewAddress && (
                    <div className="p-3 rounded-3 bg-light border">
                      <div className="row g-2">
                        <div className="col-md-4">
                          <input className="form-control" placeholder="Label (Casa/Ufficio)" value={newAddr.label} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} />
                        </div>
                        <div className="col-md-4">
                          <input className="form-control" placeholder="Nome destinatario" value={newAddr.recipient_name} onChange={(e) => setNewAddr({ ...newAddr, recipient_name: e.target.value })} />
                        </div>
                        <div className="col-md-4">
                          <input className="form-control" placeholder="Telefono" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} />
                        </div>
                        <div className="col-md-6">
                          <input className="form-control" placeholder="Via / Indirizzo" value={newAddr.street_line_1} onChange={(e) => setNewAddr({ ...newAddr, street_line_1: e.target.value })} />
                        </div>
                        <div className="col-md-3">
                          <input className="form-control" placeholder="CAP" value={newAddr.postal_code} onChange={(e) => setNewAddr({ ...newAddr, postal_code: e.target.value })} />
                        </div>
                        <div className="col-md-3">
                          <input className="form-control" placeholder="Città" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} />
                        </div>
                      </div>
                      <button type="button" onClick={handleSaveAddress} className="btn btn-aurelia btn-sm mt-3">
                        {t('common.save')}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Scheduling */}
              <div className="oa-card p-4">
                <h5 className="mb-3">{t('checkout.scheduling')}</h5>
                <div className="d-flex flex-column gap-2">
                  <label className="d-flex align-items-center gap-2">
                    <input type="radio" checked={!isScheduled} onChange={() => setIsScheduled(false)} className="form-check-input mt-0" />
                    <span>{t('checkout.immediate')}</span>
                  </label>
                  <label className="d-flex align-items-center gap-2">
                    <input type="radio" checked={isScheduled} onChange={() => setIsScheduled(true)} className="form-check-input mt-0" />
                    <span>{t('checkout.scheduled')}</span>
                  </label>
                  {isScheduled && (
                    <input
                      type="datetime-local"
                      className="form-control mt-2"
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      required
                    />
                  )}
                </div>
              </div>

              {/* Payment Method */}
              <div className="oa-card p-4">
                <h5 className="mb-3">{t('checkout.paymentMethod')}</h5>
                <div className="d-flex flex-column gap-2">
                  {[
                    { id: 'stripe_card', label: t('checkout.stripeCard') },
                    { id: 'apple_pay', label: t('checkout.applePay') },
                    { id: 'google_pay', label: t('checkout.googlePay') },
                    ...(orderType === 'delivery'
                      ? [{ id: 'cash_on_delivery', label: t('checkout.cashOnDelivery') }]
                      : [{ id: 'cash_on_pickup', label: t('checkout.cashOnPickup') }]),
                  ].map((pm) => (
                    <label key={pm.id} className="p-3 border rounded-3 d-flex align-items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="payment_method"
                        checked={paymentMethod === pm.id}
                        onChange={() => setPaymentMethod(pm.id)}
                        className="form-check-input mt-0"
                      />
                      <span className="fw-semibold">{pm.label}</span>
                    </label>
                  ))}
                </div>

                <div className="mt-3">
                  <label className="form-label small fw-semibold">{t('checkout.orderNotes')}</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    value={customerNotes}
                    onChange={(e) => setCustomerNotes(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn btn-aurelia btn-lg py-3">
                {submitting ? t('common.loading') : t('checkout.placeOrder')}
              </button>
            </form>
          )}
        </div>

        {/* Summary */}
        <div className="col-lg-4">
          <div className="oa-card p-4">
            <h4 className="mb-3">{t('checkout.orderSummary')}</h4>
            <div className="d-flex flex-column gap-2 mb-3">
              {items.map((item) => (
                <div key={item.key} className="d-flex justify-content-between small">
                  <span>{item.quantity}x {localized(item, 'name')}</span>
                  <span>€{((item.unit_price + item.options_total) * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="input-group input-group-sm mb-3">
              <input
                type="text"
                className="form-control"
                placeholder={t('cart.couponPlaceholder')}
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
              />
              <button type="button" className="btn btn-aurelia-outline" onClick={handleApplyCoupon}>
                {t('cart.applyCoupon')}
              </button>
            </div>

            <hr />
            <div className="d-flex justify-content-between small mb-2">
              <span className="text-muted">{t('cart.subtotal')}</span>
              <span>€{Number(preview?.subtotal || 0).toFixed(2)}</span>
            </div>
            <div className="d-flex justify-content-between small mb-2">
              <span className="text-muted">{t('cart.deliveryFee')}</span>
              <span>{Number(preview?.delivery_fee || 0) === 0 ? t('cart.free') : `€${Number(preview?.delivery_fee).toFixed(2)}`}</span>
            </div>
            {Number(preview?.discount_amount || 0) > 0 && (
              <div className="d-flex justify-content-between small mb-2 text-success">
                <span>{t('cart.discount')}</span>
                <span>-€{Number(preview.discount_amount).toFixed(2)}</span>
              </div>
            )}
            <div className="d-flex justify-content-between fs-5 fw-bold mt-2 pt-2 border-top">
              <span>{t('cart.finalTotal')}</span>
              <span style={{ color: 'var(--oa-terracotta)' }}>€{Number(preview?.total || 0).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
