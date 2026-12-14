import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import { ArrowRight, Clock, MapPin, Phone, Star, Sparkles } from 'lucide-react';
import api from '../../api/client';
import { useSettings } from '../../context/SettingsContext';
import ProductCard from '../../components/common/ProductCard';
import DishImage from '../../components/common/DishImage';

export default function HomePage() {
  const { t, i18n } = useTranslation();
  const { settings, localized } = useSettings();
  const isIt = i18n.language !== 'en';

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get('/categories')).data.categories,
  });

  const { data: featuredData } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: async () => (await api.get('/products?featured=1&per_page=4')).data.data,
  });

  const { data: bestsellerData } = useQuery({
    queryKey: ['products', 'bestseller'],
    queryFn: async () => (await api.get('/products?bestseller=1&per_page=4')).data.data,
  });

  const featured = featuredData || [];
  const bestsellers = bestsellerData || [];
  const offers = settings.special_offers || [];
  const testimonials = settings.testimonials || [];
  const hours = settings.opening_hours || [];

  return (
    <div>
      {/* Hero */}
      <section className="oa-hero">
        <img
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80"
          alt="Osteria Aurelia Dining Room"
          className="oa-hero-bg"
        />
        <div className="oa-hero-overlay" />
        <div className="container position-relative py-5">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="col-lg-7"
          >
            <span className="oa-section-eyebrow d-inline-block mb-3" style={{ color: 'var(--oa-gold)' }}>
              {t('home.heroEyebrow')}
            </span>
            <h1 className="display-3 fw-bold mb-4 text-white" style={{ lineHeight: 1.08 }}>
              {t('home.heroTitle')}
            </h1>
            <p className="lead mb-4 opacity-90" style={{ maxWidth: '560px', color: '#EAE0D5' }}>
              {t('home.heroSubtitle')}
            </p>
            <div className="d-flex flex-wrap gap-3">
              <Link to="/menu" className="btn btn-aurelia btn-lg px-4 py-3 d-inline-flex align-items-center gap-2">
                {t('home.exploreMenu')} <ArrowRight size={18} />
              </Link>
              <Link to="/reservations" className="btn btn-outline-light btn-lg rounded-pill px-4 py-3">
                {t('home.bookTable')}
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Philosophy / Intro */}
      <section className="py-5 my-4">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div className="rounded-4 overflow-hidden shadow-lg" style={{ aspectRatio: '4 / 3' }}>
                <DishImage
                  src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80"
                  alt="Chef plating Italian pasta"
                  className="w-100 h-100 object-fit-cover"
                />
              </div>
            </div>
            <div className="col-lg-6">
              <span className="oa-section-eyebrow">{t('home.introEyebrow')}</span>
              <h2 className="display-5 mt-2 mb-3">{t('home.introTitle')}</h2>
              <p className="text-muted fs-5 mb-4" style={{ lineHeight: 1.75 }}>
                {t('home.introText')}
              </p>
              <Link to="/about" className="btn btn-aurelia-outline">
                {t('nav.about')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-5" style={{ backgroundColor: 'var(--oa-surface-warm)' }}>
        <div className="container">
          <div className="d-flex justify-content-between align-items-end mb-4">
            <div>
              <span className="oa-section-eyebrow">{t('nav.menu')}</span>
              <h2 className="display-6 mb-0 mt-1">{t('home.categoriesTitle')}</h2>
            </div>
            <Link to="/menu" className="text-decoration-none fw-semibold" style={{ color: 'var(--oa-terracotta)' }}>
              {t('home.exploreMenu')} &rarr;
            </Link>
          </div>

          <div className="row g-4">
            {categories.map((cat) => (
              <div className="col-6 col-md-4 col-lg-2" key={cat.id}>
                <Link to={`/menu?category=${cat.slug}`} className="text-decoration-none text-dark">
                  <div className="oa-card h-100 text-center">
                    <div className="oa-card-img-wrap" style={{ aspectRatio: '1 / 1' }}>
                      <DishImage src={cat.image} alt={localized(cat, 'name')} />
                    </div>
                    <div className="p-3">
                      <h6 className="mb-1 fw-bold">{localized(cat, 'name')}</h6>
                      <span className="small text-muted">{cat.products_count} piatti</span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Dishes */}
      <section className="py-5 my-3">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end mb-4">
            <h2 className="display-6 mb-0">{t('home.featuredTitle')}</h2>
            <Link to="/menu" className="text-decoration-none fw-semibold" style={{ color: 'var(--oa-terracotta)' }}>
              {t('home.exploreMenu')} &rarr;
            </Link>
          </div>
          <div className="row g-4">
            {featured.map((p) => (
              <div className="col-md-6 col-lg-3" key={p.id}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Special Offers */}
      {offers.length > 0 && (
        <section className="py-4">
          <div className="container">
            <h2 className="display-6 mb-4">{t('home.offersTitle')}</h2>
            <div className="row g-4">
              {offers.map((offer, idx) => (
                <div className="col-md-6" key={idx}>
                  <div
                    className="p-4 p-lg-5 rounded-4 text-white h-100 d-flex flex-column justify-content-between"
                    style={{ background: idx % 2 === 0 ? '#1C1410' : '#7E351B' }}
                  >
                    <div>
                      <span className="badge rounded-pill mb-3 px-3 py-2" style={{ backgroundColor: 'rgba(201,147,59,0.25)', color: '#F3D08A' }}>
                        <Sparkles size={13} className="me-1" />
                        {isIt ? offer.badge_it : offer.badge_en}
                      </span>
                      <h3 className="h2 text-white mb-2">{isIt ? offer.title_it : offer.title_en}</h3>
                      <p className="opacity-75 mb-4">{isIt ? offer.subtitle_it : offer.subtitle_en}</p>
                    </div>
                    {offer.code && (
                      <div className="d-inline-flex align-items-center gap-2">
                        <span className="small opacity-75">Coupon:</span>
                        <code className="bg-white text-dark px-3 py-1 rounded-pill fw-bold">{offer.code}</code>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Best Sellers */}
      <section className="py-5 my-3">
        <div className="container">
          <h2 className="display-6 mb-4">{t('home.bestsellersTitle')}</h2>
          <div className="row g-4">
            {bestsellers.map((p) => (
              <div className="col-md-6 col-lg-3" key={p.id}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Swiper */}
      {testimonials.length > 0 && (
        <section className="py-5" style={{ backgroundColor: 'var(--oa-surface-warm)' }}>
          <div className="container">
            <div className="text-center mb-5">
              <span className="oa-section-eyebrow">Osteria Aurelia</span>
              <h2 className="display-6 mt-1">{t('home.testimonialsTitle')}</h2>
            </div>

            <Swiper
              modules={[Autoplay, Pagination]}
              spaceBetween={24}
              slidesPerView={1}
              breakpoints={{ 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}
              autoplay={{ delay: 5000 }}
              pagination={{ clickable: true }}
              className="pb-5"
            >
              {testimonials.map((item, idx) => (
                <SwiperSlide key={idx}>
                  <div className="oa-card p-4 h-100">
                    <div className="d-flex gap-1 mb-3">
                      {Array.from({ length: item.rating || 5 }).map((_, s) => (
                        <Star key={s} size={16} fill="#C9933B" color="#C9933B" />
                      ))}
                    </div>
                    <p className="fst-italic text-muted mb-4" style={{ lineHeight: 1.7 }}>
                      &ldquo;{isIt ? item.quote_it : item.quote_en}&rdquo;
                    </p>
                    <div>
                      <div className="fw-bold">{item.name}</div>
                      <div className="small text-muted">{isIt ? item.role_it : item.role_en}</div>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </section>
      )}

      {/* Hours & Contact + CTA */}
      <section className="py-5 my-3">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="oa-card p-4 p-lg-5 h-100">
                <h3 className="h3 mb-4 d-flex align-items-center gap-2">
                  <Clock size={22} color="#B85D3B" /> {t('home.hoursTitle')}
                </h3>
                <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
                  {hours.map((h, i) => (
                    <li key={i} className="d-flex justify-content-between py-2 border-bottom">
                      <span className="fw-semibold">{isIt ? h.day_it : h.day_en}</span>
                      <span className="text-muted">{h.closed ? t('home.closed') : `${h.open} – ${h.close}`}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="oa-card p-4 p-lg-5 h-100 d-flex flex-column justify-content-between">
                <div>
                  <h3 className="h3 mb-4">{t('home.contactTitle')}</h3>
                  <p className="d-flex align-items-center gap-3 mb-3">
                    <MapPin size={20} color="#B85D3B" />
                    <span>{settings.restaurant_address || 'Via Margutta 48, 00187 Roma, Italia'}</span>
                  </p>
                  <p className="d-flex align-items-center gap-3 mb-3">
                    <Phone size={20} color="#B85D3B" />
                    <span>{settings.restaurant_phone || '+39 06 8942 5510'}</span>
                  </p>
                </div>
                <div className="p-4 rounded-4 mt-4" style={{ backgroundColor: 'var(--oa-surface-warm)' }}>
                  <h4 className="h4 mb-2">{t('home.ctaTitle')}</h4>
                  <p className="small text-muted mb-3">{t('home.ctaSubtitle')}</p>
                  <div className="d-flex flex-wrap gap-2">
                    <Link to="/menu" className="btn btn-aurelia btn-sm">{t('home.exploreMenu')}</Link>
                    <Link to="/reservations" className="btn btn-aurelia-outline btn-sm">{t('home.bookTable')}</Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
