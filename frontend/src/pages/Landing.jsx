import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-primary-900/20 to-slate-900 text-white">
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <motion.span
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-2xl font-display font-bold text-primary-400"
        >
          VoteSecure
        </motion.span>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex gap-4"
        >
          <Link to="/login" className="px-4 py-2 rounded-xl hover:bg-white/10 transition">
            Login
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 transition"
          >
            Register
          </Link>
        </motion.div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 pt-20 pb-32">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h1 className="text-5xl md:text-7xl font-display font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-primary-300">
            Secure Online Voting
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-12">
            Cast your vote with confidence. Email & mobile verification, one vote per user, and transparent results.
          </p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap justify-center gap-4"
          >
            <Link
              to="/register"
              className="px-8 py-4 rounded-xl bg-primary-600 hover:bg-primary-500 font-medium text-lg transition shadow-lg shadow-primary-600/30"
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className="px-8 py-4 rounded-xl border border-white/30 hover:bg-white/10 font-medium text-lg transition"
            >
              Sign In
            </Link>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="grid md:grid-cols-3 gap-8 mt-24"
        >
          {[
            { title: 'Verified Identity', desc: 'Email and mobile OTP verification for every voter.', icon: '✓' },
            { title: 'One Vote, One User', desc: 'Strict one-vote-per-election to ensure fairness.', icon: '🗳' },
            { title: 'Transparent Results', desc: 'Results published only after election ends.', icon: '📊' },
          ].map((item, i) => (
            <div
              key={i}
              className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur hover:bg-white/10 transition"
            >
              <div className="text-3xl mb-3">{item.icon}</div>
              <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
              <p className="text-slate-400">{item.desc}</p>
            </div>
          ))}
        </motion.div>
      </main>
    </div>
  );
}
