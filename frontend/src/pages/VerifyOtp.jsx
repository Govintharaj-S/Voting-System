import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function VerifyOtp() {
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('request'); // request | verify
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const mobileValue = user?.mobile ? user.mobile : mobile;

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/request-otp', { mobile: mobileValue });
      setStep('verify');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/verify-otp', { mobile: mobileValue, otp });
      login(data);
      navigate(user?.role === 'ADMIN' ? '/admin' : user?.role === 'CANDIDATE' ? '/candidate' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  if (user?.mobileVerified) {
    navigate(user?.role === 'ADMIN' ? '/admin' : user?.role === 'CANDIDATE' ? '/candidate' : '/dashboard');
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card w-full max-w-md p-8"
      >
        <h1 className="text-2xl font-display font-bold text-center mb-6">Verify Mobile</h1>
        {step === 'request' && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            {error && <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Mobile Number</label>
              <input
                type="tel"
                value={mobileValue}
                onChange={(e) => setMobile(e.target.value)}
                disabled={!!user?.mobile}
                className="input-field"
                required
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Sending...' : 'Send OTP to Email'}
            </button>
          </form>
        )}
        {step === 'verify' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            {error && <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}
            <p className="text-slate-600 text-sm">OTP sent to your registered email. Enter it below.</p>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">OTP (6 digits)</label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="input-field text-center text-2xl tracking-widest"
                maxLength={6}
                required
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Verifying...' : 'Verify'}
            </button>
            <button
              type="button"
              onClick={() => setStep('request')}
              className="w-full text-slate-600 hover:underline text-sm"
            >
              Use different number
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
