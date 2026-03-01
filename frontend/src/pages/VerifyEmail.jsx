import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [message, setMessage] = useState('');
  const { login, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('No verification token provided.');
      return;
    }
    let cancelled = false;
    setStatus('loading');
    api.post('/auth/verify-email', { token })
      .then(({ data }) => {
        if (!cancelled) {
          login(data);
          setStatus('success');
          setMessage('Email verified. Redirecting to OTP verification...');
          setTimeout(() => navigate('/verify-otp'), 1500);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setStatus('error');
          setMessage(err.response?.data?.message || 'Verification failed.');
        }
      });
    return () => { cancelled = true; };
  }, [token]);

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card max-w-md p-8 text-center">
          <p className="text-red-600">{message}</p>
          <a href="/" className="btn-primary mt-4 inline-block">Go Home</a>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card max-w-md p-8 text-center">
        {status === 'loading' && <p>Verifying your email...</p>}
        {status === 'success' && <p className="text-emerald-600">{message}</p>}
        {status === 'error' && (
          <>
            <p className="text-red-600">{message}</p>
            <a href="/" className="btn-primary mt-4 inline-block">Go Home</a>
          </>
        )}
      </motion.div>
    </div>
  );
}
