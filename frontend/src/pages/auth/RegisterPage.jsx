import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

export default function RegisterPage() {
  const { t, i18n } = useTranslation();
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const schema = z.object({
    name: z.string().min(2, t('validation.required')),
    email: z.string().email(t('validation.invalidEmail')),
    phone: z.string().optional(),
    password: z.string().min(8, t('validation.minPassword')),
    password_confirmation: z.string().min(8, t('validation.minPassword')),
  }).refine((d) => d.password === d.password_confirmation, {
    message: t('validation.passwordMismatch'),
    path: ['password_confirmation'],
  });

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values) => {
    try {
      const res = await registerUser({ ...values, locale: i18n.language });
      toast.success(res.message);
      navigate('/account');
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      toast.error(firstErr || err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 520 }}>
      <div className="oa-card p-4 p-lg-5 my-4">
        <h2 className="text-center mb-4">{t('auth.registerTitle')}</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="d-flex flex-column gap-3">
          <div>
            <label className="form-label small fw-semibold">{t('auth.name')}</label>
            <input type="text" className={`form-control ${errors.name ? 'is-invalid' : ''}`} {...register('name')} />
            {errors.name && <div className="invalid-feedback">{errors.name.message}</div>}
          </div>

          <div>
            <label className="form-label small fw-semibold">{t('auth.email')}</label>
            <input type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} {...register('email')} />
            {errors.email && <div className="invalid-feedback">{errors.email.message}</div>}
          </div>

          <div>
            <label className="form-label small fw-semibold">{t('auth.phone')}</label>
            <input type="tel" className="form-control" {...register('phone')} />
          </div>

          <div>
            <label className="form-label small fw-semibold">{t('auth.password')}</label>
            <input type="password" className={`form-control ${errors.password ? 'is-invalid' : ''}`} {...register('password')} />
            {errors.password && <div className="invalid-feedback">{errors.password.message}</div>}
          </div>

          <div>
            <label className="form-label small fw-semibold">{t('auth.passwordConfirm')}</label>
            <input type="password" className={`form-control ${errors.password_confirmation ? 'is-invalid' : ''}`} {...register('password_confirmation')} />
            {errors.password_confirmation && <div className="invalid-feedback">{errors.password_confirmation.message}</div>}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn btn-aurelia py-2 mt-2">
            {isSubmitting ? t('common.loading') : t('nav.register')}
          </button>
        </form>

        <div className="text-center mt-4 small">
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className="fw-semibold text-decoration-none" style={{ color: 'var(--oa-terracotta)' }}>
            {t('nav.login')}
          </Link>
        </div>
      </div>
    </div>
  );
}
