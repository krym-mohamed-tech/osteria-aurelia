import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Star, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useCart } from '../../context/CartContext';
import { toast } from 'react-toastify';
import DishImage from './DishImage';

export default function ProductCard({ product }) {
  const { t } = useTranslation();
  const { localized } = useSettings();
  const { addItem } = useCart();

  const name = localized(product, 'name');
  const desc = localized(product, 'description');
  const hasOptions = product.options && product.options.length > 0;
  const avgRating = product.approved_reviews_avg_rating
    ? Number(product.approved_reviews_avg_rating).toFixed(1)
    : null;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (!product.is_available) return;
    addItem(product, 1, [], '');
    toast.success(t('product.addedToCart'));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35 }}
      className="oa-card h-100 d-flex flex-column"
    >
      <Link to={`/menu/${product.slug}`} className="text-decoration-none text-dark">
        <div className="oa-card-img-wrap">
          <DishImage src={product.image} alt={name} />
          {!product.is_available && (
            <span className="badge bg-dark position-absolute top-0 end-0 m-3 px-3 py-2 rounded-pill">
              {t('common.unavailable')}
            </span>
          )}
          {product.is_bestseller && product.is_available && (
            <span className="badge oa-badge-gold bg-white position-absolute top-0 start-0 m-3 shadow-sm">
              ★ Bestseller
            </span>
          )}
        </div>
      </Link>

      <div className="p-4 d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
          <Link to={`/menu/${product.slug}`} className="text-decoration-none text-dark">
            <h5 className="mb-0 fs-4">{name}</h5>
          </Link>
          {avgRating && (
            <span className="d-inline-flex align-items-center gap-1 small fw-semibold text-warning-emphasis flex-shrink-0">
              <Star size={14} fill="#C9933B" color="#C9933B" />
              {avgRating}
            </span>
          )}
        </div>

        <p className="text-muted small mb-3 flex-grow-1" style={{ lineHeight: 1.55 }}>
          {desc?.length > 105 ? `${desc.slice(0, 105)}...` : desc}
        </p>

        <div className="d-flex align-items-center justify-content-between pt-2 border-top">
          <div>
            <span className="fs-5 fw-bold" style={{ color: 'var(--oa-terracotta)' }}>
              €{Number(product.price).toFixed(2)}
            </span>
            {product.compare_at_price && (
              <span className="text-muted text-decoration-line-through small ms-2">
                €{Number(product.compare_at_price).toFixed(2)}
              </span>
            )}
          </div>

          {hasOptions ? (
            <Link to={`/menu/${product.slug}`} className="btn btn-aurelia-outline btn-sm d-inline-flex align-items-center gap-1">
              <SlidersHorizontal size={14} />
              {t('menu.customize')}
            </Link>
          ) : (
            <button
              type="button"
              disabled={!product.is_available}
              onClick={handleQuickAdd}
              className="btn btn-aurelia btn-sm d-inline-flex align-items-center gap-1"
            >
              <ShoppingBag size={14} />
              {t('menu.addToCart')}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
