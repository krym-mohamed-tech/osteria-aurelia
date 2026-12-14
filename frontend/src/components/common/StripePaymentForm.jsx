import React, { useState } from 'react';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { useTranslation } from 'react-i18next';
import { Lock } from 'lucide-react';
import api from '../../api/client';
import { useSettings } from '../../context/SettingsContext';

function InnerStripeForm({ paymentIntentId, amount, onSuccess, onError }) {
  const stripe = useStripe();
  const elements = useElements();
  const { t } = useTranslation();
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);
    setErrorMsg('');

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.href,
      },
      redirect: 'if_required',
    });

    if (error) {
      setErrorMsg(error.message || 'Payment failed');
      setProcessing(false);
      onError?.(error.message);
      return;
    }

    if (paymentIntent && paymentIntent.status === 'succeeded') {
      try {
        const { data } = await api.post('/payments/verify', {
          payment_intent_id: paymentIntent.id || paymentIntentId,
        });
        onSuccess?.(data.transaction);
      } catch (err) {
        setErrorMsg(err.response?.data?.message || 'Verification error');
      }
    }
    setProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      {errorMsg && <div className="alert alert-danger mt-3 py-2 small">{errorMsg}</div>}
      <button
        type="submit"
        disabled={!stripe || processing}
        className="btn btn-aurelia w-100 mt-3 py-2 d-flex align-items-center justify-content-center gap-2"
      >
        <Lock size={16} />
        {processing ? t('common.loading') : `${t('checkout.payNow')} (€${Number(amount).toFixed(2)})`}
      </button>
    </form>
  );
}

export default function StripePaymentForm({ clientSecret, paymentIntentId, amount, onSuccess, onError }) {
  const { stripePromise } = useSettings();
  const { i18n } = useTranslation();

  if (!stripePromise) {
    return (
      <div className="alert alert-warning small">
        Stripe publishable key is not configured in <code>VITE_STRIPE_PUBLIC_KEY</code>. Configure your test or live key to render the Stripe Payment Element.
      </div>
    );
  }

  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        locale: i18n.language === 'en' ? 'en' : 'it',
        appearance: {
          theme: 'stripe',
          variables: {
            colorPrimary: '#B85D3B',
            borderRadius: '10px',
          },
        },
      }}
    >
      <InnerStripeForm
        paymentIntentId={paymentIntentId}
        amount={amount}
        onSuccess={onSuccess}
        onError={onError}
      />
    </Elements>
  );
}
