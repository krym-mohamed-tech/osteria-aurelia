import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import api from '../../api/client';
import { useSettings } from '../../context/SettingsContext';
import ProductCard from '../../components/common/ProductCard';

export default function MenuPage() {
  const { t } = useTranslation();
  const { localized } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState('sort_order');

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get('/categories')).data.categories,
  });

  const { data: productsRes, isLoading } = useQuery({
    queryKey: ['products', search, category, minPrice, maxPrice, availableOnly, sort],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      if (minPrice) params.set('min_price', minPrice);
      if (maxPrice) params.set('max_price', maxPrice);
      if (availableOnly) params.set('available_only', '1');
      if (sort) params.set('sort', sort);
      return (await api.get(`/products?${params.toString()}`)).data;
    },
  });

  const products = productsRes?.data || [];

  const handleCategoryChange = (slug) => {
    setCategory(slug);
    if (slug) {
      setSearchParams({ category: slug });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <span className="oa-section-eyebrow">Osteria Aurelia</span>
        <h1 className="display-4 mt-1">{t('menu.title')}</h1>
        <p className="text-muted mx-auto" style={{ maxWidth: '580px' }}>{t('menu.subtitle')}</p>
      </div>

      {/* Category Pills */}
      <div className="d-flex flex-wrap justify-content-center gap-2 mb-4">
        <button
          type="button"
          onClick={() => handleCategoryChange('')}
          className={`btn rounded-pill px-4 ${category === '' ? 'btn-aurelia' : 'btn-outline-secondary'}`}
        >
          {t('menu.allCategories')}
        </button>
        {categories.map((cat) => (
          <button
            type="button"
            key={cat.id}
            onClick={() => handleCategoryChange(cat.slug)}
            className={`btn rounded-pill px-4 ${category === cat.slug ? 'btn-aurelia' : 'btn-outline-secondary'}`}
          >
            {localized(cat, 'name')}
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="oa-card p-3 p-md-4 mb-5">
        <div className="row g-3 align-items-center">
          <div className="col-md-4">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0"><Search size={16} /></span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder={t('menu.searchPlaceholder')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-6 col-md-2">
            <input
              type="number"
              min="0"
              className="form-control"
              placeholder={t('menu.minPrice')}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-2">
            <input
              type="number"
              min="0"
              className="form-control"
              placeholder={t('menu.maxPrice')}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-2">
            <select className="form-select" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="sort_order">{t('menu.sortDefault')}</option>
              <option value="price_asc">{t('menu.sortPriceAsc')}</option>
              <option value="price_desc">{t('menu.sortPriceDesc')}</option>
              <option value="newest">{t('menu.sortNewest')}</option>
            </select>
          </div>
          <div className="col-6 col-md-2">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="availableOnlyCheck"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
              />
              <label className="form-check-label small fw-semibold" htmlFor="availableOnlyCheck">
                {t('menu.availableOnly')}
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {isLoading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-secondary" />
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-5 text-muted">{t('menu.noResults')}</div>
      ) : (
        <div className="row g-4">
          {products.map((product) => (
            <div className="col-md-6 col-lg-4 col-xl-3" key={product.id}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
