import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { LoadingSpinner } from '../components/LoadingSpinner';
import Layout from '../components/Layout';

export default function CandidateDashboard() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/candidate/status')
      .then((res) => setStatus(res.data))
      .catch(() => setStatus(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center py-20"><LoadingSpinner /></div>
      </Layout>
    );
  }

  if (!status) {
    return (
      <Layout>
        <div className="max-w-md mx-auto card p-8 text-center">
          <p className="text-slate-600 mb-4">You have not registered as a candidate yet.</p>
          <a href="/candidate/register" className="btn-primary inline-block">Register as Candidate</a>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-display font-bold mb-6"
        >
          Candidate Dashboard
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6"
        >
          <div className="flex gap-4 mb-4">
            {status.photoUrl ? (
              <img src={status.photoUrl} alt="" className="w-24 h-24 rounded-xl object-cover" />
            ) : (
              <div className="w-24 h-24 rounded-xl bg-slate-200 flex items-center justify-center text-4xl">👤</div>
            )}
            <div>
              <h2 className="text-xl font-semibold">{status.name}</h2>
              <p className="text-slate-600">{status.partyName}</p>
              <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm ${status.approved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                {status.approved ? 'Approved' : 'Pending Approval'}
              </span>
            </div>
          </div>
          {status.manifesto && (
            <div className="border-t pt-4">
              <h3 className="font-medium mb-2">Manifesto</h3>
              <p className="text-slate-600 whitespace-pre-wrap">{status.manifesto}</p>
            </div>
          )}
          {status.voteCount != null && (
            <div className="mt-4 p-4 bg-primary-50 rounded-xl">
              <p className="text-primary-800 font-medium">Your vote count (latest ended election): {status.voteCount}</p>
            </div>
          )}
        </motion.div>
      </div>
    </Layout>
  );
}
