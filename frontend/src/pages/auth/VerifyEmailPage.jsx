import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const { refreshUser } = useAuth();
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verifyUrl = searchParams.get('verify_url');
    if (!verifyUrl) {
      setStatus('error');
      setMessage('Invalid verification link.');
      return;
    }

    api
      .get(verifyUrl)
      .then((res) => {
        setStatus('success');
        setMessage(res.data.message);
        refreshUser();
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed.');
      });
  }, [searchParams, refreshUser]);

  return (
    <div className="container py-5 text-center" style={{ maxWidth: 520 }}>
      <div className="oa-card p-5 my-4">
        {status === 'verifying' && <div className="spinner-border" />}
        {status !== 'verifying' && (
          <>
            <h3 className="mb-3">{status === 'success' ? '✓' : '!'}</h3>
            <p className="mb-4">{message}</p>
            <Link to="/account" className="btn btn-aurelia">Area Personale</Link>
          </>
        )}
      </div>
    </div>
  );
}
