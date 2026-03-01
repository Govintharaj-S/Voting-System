import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { LoadingSpinner } from '../components/LoadingSpinner';
import Layout from '../components/Layout';

export default function Results() {
  const { electionId } = useParams();
  const [results, setResults] = useState([]);
  const [electionTitle, setElectionTitle] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!electionId) {
      setLoading(false);
      return;
    }
    api.get(`/user/results/${electionId}`)
      .then((res) => {
        setResults(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
    api.get('/user/elections/ended').then((res) => {
      const list = res.data || [];
      const e = list.find((x) => String(x.id) === String(electionId));
      setElectionTitle(e?.title || 'Election');
    }).catch(() => {});
  }, [electionId]);

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center py-20"><LoadingSpinner /></div>
      </Layout>
    );
  }

  const totalVotes = results.reduce((s, r) => s + (r.voteCount || 0), 0);

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <Link to="/dashboard" className="text-primary-600 hover:underline mb-4 inline-block">← Back to Dashboard</Link>
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-display font-bold mb-6"
        >
          Election Results — {electionTitle}
        </motion.h1>

        {results.length === 0 ? (
          <div className="card p-8 text-center text-slate-500">
            No results available for this election yet.
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="card overflow-hidden">
              <div className="p-4 bg-slate-50 border-b">
                <p className="text-sm text-slate-500">Total votes cast</p>
                <p className="text-2xl font-bold">{totalVotes}</p>
              </div>
              <ul className="divide-y">
                {results.map((r, i) => (
                  <li key={i} className="p-4 flex items-center gap-4">
                    <div className="flex-1">
                      <p className="font-semibold">{r.candidateName}</p>
                      <p className="text-sm text-slate-500">{r.partyName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-primary-600">{r.voteCount} votes</p>
                      <p className="text-sm text-slate-500">{r.percentage}%</p>
                    </div>
                    <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${r.percentage}%` }}
                        transition={{ duration: 0.8 }}
                        className="h-full bg-primary-500 rounded-full"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
