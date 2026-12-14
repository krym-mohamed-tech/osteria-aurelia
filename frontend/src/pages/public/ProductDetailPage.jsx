import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Clock, Minus, Plus, ShoppingBag, Star, ArrowLeft } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../api/client';
import { useSettings } from '../../context/SettingsContext';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import DishImage from '../../components/common/DishImage';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { t } = useTranslation();
  const { localized } = useSettings();
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const [quantity, setQuantity] = useState(1);
  const [selectedValues, setSelectedValues] = useState({});
  const [instructions, setInstructions] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: async () => (await api.get(`/products/${slug}`)).data,
  });

  const product = data?.product;

  useEffect(() => {
    if (product?.options) {
      const defaults = {};
      product.options.forEach((opt) => {
        const def = opt.values.find((v) => v.is_default) || (opt.is_required ? opt.values[0] : null);
        if (opt.type === 'single' && def) {
          defaults[opt.id] = [def.id];
        } else {
          defaults[opt.id] = [];
        }
      });
      setSelectedValues(defaults);
    }
  }, [product]);

  const reviewMutation = useMutation({
    mutationFn: async () =>
      (await api.post(`/products/${product.id}/reviews`, { rating: reviewRating, comment: reviewComment })).data,
    onSuccess: (res) => {
      toast.success(res.message);
      setReviewComment('');
      queryClient.invalidateQueries({ queryKey: ['product', slug] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Error submitting review');
    },
  });

  if (isLoading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-secondary" />
      </div>
    );
  }

  if (!product) return null;

  const chosenValueObjects = [];
  product.options?.forEach((opt) => {
    const ids = selectedValues[opt.id] || [];
    opt.values?.forEach((val) => {
      if (ids.includes(val.id)) chosenValueObjects.push(val);
    });
  });

  const optionsTotal = chosenValueObjects.reduce((s, v) => s + Number(v.price_modifier || 0), 0);
  const unitTotal = Number(product.price) + optionsTotal;
  const finalPrice = unitTotal * quantity;

  const toggleOptionValue = (option, valueId) => {
    setSelectedValues((prev) => {
      const current = prev[option.id] || [];
      if (option.type === 'single') {
        return { ...prev, [option.id]: [valueId] };
      }
      if (current.includes(valueId)) {
        return { ...prev, [option.id]: current.filter((id) => id !== valueId) };
      }
      return { ...prev, [option.id]: [...current, valueId] };
    });
  };

  const handleAddToCart = () => {
    addItem(product, quantity, chosenValueObjects, instructions);
    toast.success(t('product.addedToCart'));
  };

  return (
    <div className="container py-5">
      <Link to="/menu" className="text-decoration-none text-muted d-inline-flex align-items-center gap-2 mb-4">
        <ArrowLeft size={16} /> {t('common.back')}
      </Link>

      <div className="row g-5">
        <div className="col-lg-6">
          <div className="oa-card">
            <div className="oa-card-img-wrap" style={{ aspectRatio: '4 / 3' }}>
              <DishImage src={product.image} alt={localized(product, 'name')} />
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <span className="oa-section-eyebrow">{localized(product.category, 'name')}</span>
          <h1 className="display-5 mt-1 mb-2">{localized(product, 'name')}</h1>

          <div className="d-flex align-items-center gap-3 mb-3">
            <span className="fs-3 fw-bold" style={{ color: 'var(--oa-terracotta)' }}>
              €{Number(product.price).toFixed(2)}
            </span>
            {product.approved_reviews_count > 0 && (
              <span className="d-inline-flex align-items-center gap-1 small fw-semibold">
                <Star size={16} fill="#C9933B" color="#C9933B" />
                {Number(product.approved_reviews_avg_rating).toFixed(1)} ({product.approved_reviews_count})
              </span>
            )}
            <span className="small text-muted d-inline-flex align-items-center gap-1">
              <Clock size={15} /> {product.preparation_time_minutes} {t('product.minutes')}
            </span>
          </div>

          <p className="text-muted mb-4" style={{ lineHeight: 1.75 }}>{localized(product, 'description')}</p>

          {localized(product, 'ingredients') && (
            <div className="p-3 rounded-3 mb-4" style={{ backgroundColor: 'var(--oa-surface-warm)' }}>
              <strong className="small text-uppercase d-block mb-1">{t('product.ingredients')}</strong>
              <span className="small text-muted">{localized(product, 'ingredients')}</span>
            </div>
          )}

          {/* Customization & Extras */}
          {product.options?.length > 0 && (
            <div className="mb-4">
              <h5 className="mb-3">{t('product.customizations')}</h5>
              {product.options.map((opt) => (
                <div key={opt.id} className="mb-3 p-3 border rounded-3 bg-white">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <strong>{localized(opt, 'name')}</strong>
                    <span className="badge bg-light text-dark border">
                      {opt.is_required ? t('common.required') : t('common.optional')}
                    </span>
                  </div>
                  <div className="d-flex flex-column gap-2">
                    {opt.values.map((val) => {
                      const checked = (selectedValues[opt.id] || []).includes(val.id);
                      return (
                        <label key={val.id} className="d-flex justify-content-between align-items-center cursor-pointer">
                          <span className="d-flex align-items-center gap-2">
                            <input
                              type={opt.type === 'single' ? 'radio' : 'checkbox'}
                              name={`opt-${opt.id}`}
                              checked={checked}
                              onChange={() => toggleOptionValue(opt, val.id)}
                              className="form-check-input mt-0"
                            />
                            <span>{localized(val, 'name')}</span>
                          </span>
                          {Number(val.price_modifier) > 0 && (
                            <span className="small fw-semibold text-muted">+€{Number(val.price_modifier).toFixed(2)}</span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mb-4">
            <label className="form-label small fw-semibold">{t('product.specialInstructions')}</label>
            <input
              type="text"
              className="form-control"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
          </div>

          <div className="d-flex flex-wrap align-items-center gap-3">
            <div className="d-inline-flex align-items-center border rounded-pill bg-white px-2 py-1">
              <button
                type="button"
                className="btn btn-sm border-0"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                <Minus size={16} />
              </button>
              <span className="px-3 fw-bold">{quantity}</span>
              <button
                type="button"
                className="btn btn-sm border-0"
                onClick={() => setQuantity((q) => q + 1)}
              >
                <Plus size={16} />
              </button>
            </div>

            <button
              type="button"
              disabled={!product.is_available}
              onClick={handleAddToCart}
              className="btn btn-aurelia btn-lg flex-grow-1 d-inline-flex align-items-center justify-content-center gap-2"
            >
              <ShoppingBag size={18} />
              {product.is_available
                ? `${t('menu.addToCart')} — €${finalPrice.toFixed(2)}`
                : t('common.unavailable')}
            </button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <hr className="my-5" />
      <div className="row g-4">
        <div className="col-lg-7">
          <h3 className="mb-4">{t('product.reviewsTitle')}</h3>
          {product.approved_reviews?.length === 0 ? (
            <p className="text-muted">{t('product.noReviews')}</p>
          ) : (
            <div className="d-flex flex-column gap-3">
              {product.approved_reviews?.map((rev) => (
                <div key={rev.id} className="oa-card p-4">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <strong>{rev.user?.name}</strong>
                    <div className="d-flex gap-1">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} size={14} fill="#C9933B" color="#C9933B" />
                      ))}
                    </div>
                  </div>
                  {rev.comment && <p className="mb-2 text-muted">{rev.comment}</p>}
                  {rev.admin_reply && (
                    <div className="p-2 rounded bg-light small border-start border-3 border-warning">
                      <strong>Osteria Aurelia:</strong> {rev.admin_reply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="col-lg-5">
          <div className="oa-card p-4">
            <h4 className="mb-3">{t('product.writeReview')}</h4>
            {data?.can_review ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  reviewMutation.mutate();
                }}
              >
                <div className="mb-3">
                  <label className="form-label small fw-semibold">{t('product.rating')}</label>
                  <select
                    className="form-select"
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>{n} / 5 ★</option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder={t('product.commentPlaceholder')}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                  />
                </div>
                <button type="submit" disabled={reviewMutation.isPending} className="btn btn-aurelia w-100">
                  {t('product.submitReview')}
                </button>
              </form>
            ) : (
              <p className="small text-muted mb-0">
                {isAuthenticated ? t('product.onlyBuyersCanReview') : t('cart.loginRequired')}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
