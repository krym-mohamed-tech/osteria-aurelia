import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard, UtensilsCrossed, FolderKanban, ShoppingBag,
  CalendarClock, Ticket, Star, Users, CreditCard, Settings, UserCog, LogOut, Store
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import LanguageSwitcher from '../common/LanguageSwitcher';

export default function AdminLayout() {
  const { t } = useTranslation();
  const { user, logout, can } = useAuth();
  const navigate = useNavigate();
  const role = user?.roles?.[0];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/admin', end: true, icon: LayoutDashboard, label: t('admin.dashboard'), show: true },
    { to: '/admin/orders', icon: ShoppingBag, label: t('admin.orders'), show: can('manage_orders') },
    { to: '/admin/reservations', icon: CalendarClock, label: t('admin.reservations'), show: can('manage_reservations') },
    { to: '/admin/products', icon: UtensilsCrossed, label: t('admin.products'), show: can('manage_products') },
    { to: '/admin/categories', icon: FolderKanban, label: t('admin.categories'), show: can('manage_categories') },
    { to: '/admin/coupons', icon: Ticket, label: t('admin.coupons'), show: can('manage_coupons') },
    { to: '/admin/reviews', icon: Star, label: t('admin.reviews'), show: can('manage_reviews') },
    { to: '/admin/customers', icon: Users, label: t('admin.customers'), show: can('manage_customers') },
    { to: '/admin/payments', icon: CreditCard, label: t('admin.payments'), show: can('view_payments') },
    { to: '/admin/settings', icon: Settings, label: t('admin.settings'), show: can('manage_settings') },
    { to: '/admin/profile', icon: UserCog, label: t('admin.profile'), show: true },
  ];

  return (
    <div className="container-fluid">
      <div className="row">
        <aside className="col-lg-2 col-md-3 oa-admin-sidebar p-3 d-flex flex-column">
          <div className="px-2 py-3 border-bottom border-secondary border-opacity-25 mb-3">
            <Link to="/admin" className="text-decoration-none">
              <div className="font-serif fs-4 text-uppercase" style={{ color: 'var(--oa-gold)', letterSpacing: '0.08em' }}>
                Osteria Aurelia
              </div>
            </Link>
            <div className="small text-secondary mt-1">
              {user?.name}{role ? ` (${t(`admin.roles.${role}`, { defaultValue: role })})` : ''}
            </div>
          </div>

          <nav className="d-flex flex-column gap-1 flex-grow-1">
            {navItems.filter((i) => i.show).map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.to} to={item.to} end={item.end} className="oa-admin-link">
                  <Icon size={17} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="pt-3 border-top border-secondary border-opacity-25 d-flex flex-column gap-2">
            <Link to="/" className="oa-admin-link">
              <Store size={17} />
              <span>{t('admin.storefront')}</span>
            </Link>
            <button onClick={handleLogout} className="oa-admin-link border-0 bg-transparent text-danger w-100 text-start">
              <LogOut size={17} />
              <span>{t('nav.logout')}</span>
            </button>
          </div>
        </aside>

        <main className="col-lg-10 col-md-9 p-4" style={{ backgroundColor: '#F7F3ED', minHeight: '100vh' }}>
          <div className="d-flex justify-content-end mb-4">
            <LanguageSwitcher />
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
