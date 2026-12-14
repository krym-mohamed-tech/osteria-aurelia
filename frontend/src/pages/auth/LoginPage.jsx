import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const schema = z.object({
    email: z.string().email(t('validation.invalidEmail')),
    password: z.string().min(1, t('validation.required')),
  });

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values) => {
    try {
      const user = await login(values);
      toast.success(`Bentornato, ${user.name}!`);
      const dest = location.state?.from?.pathname || (user.roles?.includes('admin') || user.roles?.includes('staff') ? '/admin' : '/account');
      navigate(dest, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.errors?.email?.[0] || err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 480 }}>
      <div className="oa-card p-4 p-lg-5 my-4">
        <h2 className="text-center mb-4">{t('auth.loginTitle')}</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="d-flex flex-column gap-3">
          <div>
            <label className="form-label small fw-semibold">{t('auth.email')}</label>
            <input type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} {...register('email')} />
            {errors.email && <div className="invalid-feedback">{errors.email.message}</div>}
          </div>

          <div>
            <label className="form-label small fw-semibold">{t('auth.password')}</label>
            <input type="password" className={`form-control ${errors.password ? 'is-invalid' : ''}`} {...register('password')} />
            {errors.password && <div className="invalid-feedback">{errors.password.message}</div>}
          </div>

          <div className="text-end">
            <Link to="/forgot-password" className="small text-decoration-none" style={{ color: 'var(--oa-terracotta)' }}>
              {t('auth.forgotPassword')}
            </Link>
          </div>

          <button type="submit" disabled={isSubmitting} className="btn btn-aurelia py-2 mt-2">
            {isSubmitting ? t('common.loading') : t('nav.login')}
          </button>
        </form>

        <div className="text-center mt-4 small">
          {t('auth.noAccount')}{' '}
          <Link to="/register" className="fw-semibold text-decoration-none" style={{ color: 'var(--oa-terracotta)' }}>
            {t('nav.register')}
          </Link>
        </div>
      </div>
    </div>
  );
}
