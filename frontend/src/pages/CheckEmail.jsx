import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function CheckEmail() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card w-full max-w-md p-8 text-center"
      >
        <h1 className="text-2xl font-display font-bold mb-4">Check your email</h1>
        <p className="text-slate-600 mb-6">
          We sent you a verification link. Click it to verify your email, then you can sign in and complete mobile OTP verification.
        </p>
        <Link to="/login" className="btn-primary inline-block">Go to Login</Link>
      </motion.div>
    </div>
  );
}
