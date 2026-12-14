import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar
} from 'recharts';
import { Euro, ShoppingBag, Clock, CheckCircle2, Users, CalendarClock } from 'lucide-react';
import api from '../../api/client';

export default function AdminDashboardPage() {
  const { t, i18n } = useTranslation();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => (await api.get('/admin/dashboard')).data,
  });

  if (isLoading) {
    return <div className="text-center py-5"><div className="spinner-border" /></div>;
  }

  const kpis = data?.kpis || {};
  const chartData = data?.revenue_chart || [];
  const recentOrders = data?.recent_orders || [];
  const formatCurrency = (value) => new Intl.NumberFormat(i18n.language, {
    style: 'currency',
    currency: 'EUR',
  }).format(Number(value) || 0);
  const formatNumber = (value) => new Intl.NumberFormat(i18n.language).format(Number(value) || 0);

  const cards = [
    { label: t('admin.totalSales'), value: formatCurrency(kpis.total_sales), icon: Euro, color: '#B85D3B' },
    { label: t('admin.totalOrders'), value: formatNumber(kpis.total_orders), icon: ShoppingBag, color: '#1C1410' },
    { label: t('admin.pendingOrders'), value: formatNumber(kpis.pending_orders), icon: Clock, color: '#C9933B' },
    { label: t('admin.completedOrders'), value: formatNumber(kpis.completed_orders), icon: CheckCircle2, color: '#556B2F' },
    { label: t('admin.totalCustomers'), value: formatNumber(kpis.total_customers), icon: Users, color: '#3A2E28' },
    { label: t('admin.totalReservations'), value: formatNumber(kpis.total_reservations), icon: CalendarClock, color: '#8A5E14' },
  ];

  return (
    <div>
      <h2 className="mb-4">{t('admin.dashboard')}</h2>

      <div className="row g-3 mb-4">
        {cards.map((c, idx) => {
          const Icon = c.icon;
          return (
            <div className="col-6 col-xl-2" key={idx}>
              <div className="oa-card p-3 h-100">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small text-muted">{c.label}</span>
                  <Icon size={18} color={c.color} />
                </div>
                <div className="fs-4 fw-bold">{c.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-8">
          <div className="oa-card p-4 h-100">
            <h5 className="mb-4">{t('admin.revenueChart')}</h5>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EAE0D5" />
                  <XAxis
                    dataKey="date"
                    fontSize={12}
                    tickFormatter={(value) => new Date(`${value}T12:00:00`).toLocaleDateString(i18n.language, { day: '2-digit', month: '2-digit' })}
                  />
                  <YAxis fontSize={12} />
                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                    labelFormatter={(value) => new Date(`${value}T12:00:00`).toLocaleDateString(i18n.language)}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#B85D3B" fill="rgba(184,93,59,0.2)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="oa-card p-4 h-100">
            <h5 className="mb-4">{t('admin.totalOrders')}</h5>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={chartData.slice(-10)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EAE0D5" />
                  <XAxis
                    dataKey="date"
                    fontSize={12}
                    tickFormatter={(value) => new Date(`${value}T12:00:00`).toLocaleDateString(i18n.language, { day: '2-digit', month: '2-digit' })}
                  />
                  <YAxis fontSize={12} allowDecimals={false} />
                  <Tooltip
                    formatter={(value, name) => [name === 'revenue' ? formatCurrency(value) : formatNumber(value), t(name === 'revenue' ? 'admin.totalSales' : 'admin.totalOrders')]}
                    labelFormatter={(value) => new Date(`${value}T12:00:00`).toLocaleDateString(i18n.language)}
                  />
                  <Bar dataKey="orders" fill="#C9933B" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="oa-card p-4">
        <h5 className="mb-3">{t('admin.recentOrders')}</h5>
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>{t('admin.customer')}</th>
                <th>{t('admin.orderType')}</th>
                <th>{t('common.status')}</th>
                <th className="text-end">{t('common.total')}</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr key={o.id}>
                  <td className="fw-bold">{o.order_number}</td>
                  <td>{o.user?.name}</td>
                  <td>{t(`checkout.${o.order_type}`, { defaultValue: o.order_type })}</td>
                  <td><span className="badge bg-light text-dark border">{t(`orderStatus.${o.status}`)}</span></td>
                  <td className="text-end fw-bold">{formatCurrency(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
