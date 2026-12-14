import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Minus, Plus, Trash2, ShoppingBag, Tag } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../api/client';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';
import DishImage from '../../components/common/DishImage';

export default function CartPage() {
  const { t } = useTranslation();
  const { items, subtotal, coupon, setCoupon, updateQuantity, removeItem } = useCart();
  const { settings, localized } = useSettings();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState(coupon?.code || '');
  const [applying, setApplying] = useState(false);

  const deliveryFee = Number(settings.delivery_fee ?? 3.5);
  const freeThreshold = Number(settings.free_delivery_threshold ?? 0);
  const effectiveDelivery = freeThreshold > 0 && subtotal >= freeThreshold ? 0 : deliveryFee;
  const discount = coupon ? Number(coupon.discount_amount || 0) : 0;
  const total = Math.max(0, subtotal + effectiveDelivery - discount);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplying(true);
    try {
      const { data } = await api.post('/coupons/validate', {
        code: couponInput.trim(),
        subtotal,
      });
      setCoupon(data.coupon);
      toast.success(`Coupon ${data.coupon.code} applied!`);
    } catch (err) {
      toast.error(err.response?.data?.errors?.coupon_code?.[0] || err.response?.data?.message || 'Invalid coupon');
    } finally {
      setApplying(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container py-5 text-center my-5">
        <ShoppingBag size={48} className="text-muted mb-3" />
        <h2 className="mb-3">{t('cart.empty')}</h2>
        <Link to="/menu" className="btn btn-aurelia">{t('cart.browseMenu')}</Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h1 className="display-5 mb-4">{t('cart.title')}</h1>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="d-flex flex-column gap-3">
            {items.map((item) => (
              <div key={item.key} className="oa-card p-3 d-flex align-items-center gap-3">
                <div style={{ width: 90, height: 90, flexShrink: 0 }} className="rounded-3 overflow-hidden">
                  <DishImage src={item.image} alt={localized(item, 'name')} className="w-100 h-100 object-fit-cover" />
                </div>

                <div className="flex-grow-1">
                  <h5 className="mb-1">{localized(item, 'name')}</h5>
                  {item.selected_options?.length > 0 && (
                    <div className="small text-muted mb-1">
                      {item.selected_options.map((o) => localized(o, 'name')).join(', ')}
                    </div>
                  )}
                  {item.special_instructions && (
                    <div className="small fst-italic text-muted">{item.special_instructions}</div>
                  )}
                  <div className="fw-bold mt-1" style={{ color: 'var(--oa-terracotta)' }}>
                    €{((item.unit_price + item.options_total) * item.quantity).toFixed(2)}
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2">
                  <div className="d-inline-flex align-items-center border rounded-pill px-1">
                    <button
                      type="button"
                      className="btn btn-sm border-0"
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                    >
                      <Minus size={14} />
                    </button>
                    <span className="px-2 fw-bold small">{item.quantity}</span>
                    <button
                      type="button"
                      className="btn btn-sm border-0"
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger rounded-circle"
                    onClick={() => removeItem(item.key)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="oa-card p-4">
            <h4 className="mb-3">{t('checkout.orderSummary')}</h4>

            <form onSubmit={handleApplyCoupon} className="mb-4">
              <div className="input-group">
                <span className="input-group-text bg-white"><Tag size={15} /></span>
                <input
                  type="text"
                  className="form-control"
                  placeholder={t('cart.couponPlaceholder')}
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                />
                <button className="btn btn-aurelia" type="submit" disabled={applying}>
                  {t('cart.applyCoupon')}
                </button>
              </div>
              {coupon && (
                <div className="d-flex justify-content-between align-items-center mt-2 small text-success">
                  <span>{coupon.code} (-€{discount.toFixed(2)})</span>
                  <button
                    type="button"
                    className="btn btn-link btn-sm text-danger p-0"
                    onClick={() => {
                      setCoupon(null);
                      setCouponInput('');
                    }}
                  >
                    {t('cart.removeCoupon')}
                  </button>
                </div>
              )}
            </form>

            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">{t('cart.subtotal')}</span>
              <span>€{subtotal.toFixed(2)}</span>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">{t('cart.deliveryFee')}</span>
              <span>{effectiveDelivery === 0 ? t('cart.free') : `€${effectiveDelivery.toFixed(2)}`}</span>
            </div>
            {discount > 0 && (
              <div className="d-flex justify-content-between mb-2 text-success">
                <span>{t('cart.discount')}</span>
                <span>-€{discount.toFixed(2)}</span>
              </div>
            )}
            <hr />
            <div className="d-flex justify-content-between fs-5 fw-bold mb-4">
              <span>{t('cart.finalTotal')}</span>
              <span style={{ color: 'var(--oa-terracotta)' }}>€{total.toFixed(2)}</span>
            </div>

            {!isAuthenticated && (
              <div className="alert alert-warning small py-2 mb-3">
                {t('cart.loginRequired')}
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate(isAuthenticated ? '/checkout' : '/login')}
              className="btn btn-aurelia w-100 py-2"
            >
              {isAuthenticated ? t('cart.proceedCheckout') : t('nav.login')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
