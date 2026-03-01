import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { LoadingSpinner } from '../components/LoadingSpinner';

export default function VotePage() {
  const { electionId } = useParams();
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/user/candidates', { params: { electionId } })
      .then((r) => setCandidates(r.data))
      .catch(() => setError('Could not load candidates'))
      .finally(() => setLoading(false));
  }, [electionId]);

  const handleVote = async (e) => {
    e.preventDefault();
    if (!selectedId) return;
    setSubmitting(true);
    setError('');
    try {
      await api.post('/user/vote', { candidateId: selectedId, electionId: Number(electionId) });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Vote failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-display font-bold text-center mb-6">Cast Your Vote</h1>
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>
        )}
        <form onSubmit={handleVote}>
          <div className="space-y-4">
            {candidates.map((c) => (
              <motion.label
                key={c.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`block card p-4 cursor-pointer border-2 transition ${
                  selectedId === c.id ? 'border-primary-500 bg-primary-50/50' : 'border-transparent'
                }`}
              >
                <input
                  type="radio"
                  name="candidate"
                  value={c.id}
                  checked={selectedId === c.id}
                  onChange={() => setSelectedId(c.id)}
                  className="sr-only"
                />
                <div className="flex items-center gap-4">
                  {c.photoUrl ? (
                    <img src={c.photoUrl} alt="" className="w-16 h-16 rounded-full object-cover" />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-slate-200 flex items-center justify-center text-2xl text-slate-500">
                      {c.name?.charAt(0)}
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-slate-800">{c.name}</p>
                    <p className="text-sm text-slate-500">{c.partyName}</p>
                    {c.manifesto && (
                      <p className="text-sm text-slate-600 mt-1 line-clamp-2">{c.manifesto}</p>
                    )}
                  </div>
                </div>
              </motion.label>
            ))}
          </div>
          <div className="mt-6 flex gap-4">
            <button
              type="submit"
              disabled={!selectedId || submitting}
              className="btn-primary flex-1 py-3"
            >
              {submitting ? 'Submitting...' : 'Submit Vote'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-secondary py-3"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
