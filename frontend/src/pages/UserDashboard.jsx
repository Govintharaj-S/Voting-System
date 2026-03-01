import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { LoadingSpinner } from '../components/LoadingSpinner';
import Layout from '../components/Layout';

export default function UserDashboard() {
  const { user } = useAuth();
  const [elections, setElections] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [selectedElection, setSelectedElection] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });
  const [hasVoted, setHasVoted] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/user/profile'),
      api.get('/user/elections/active'),
      api.get('/user/elections/ended'),
    ])
      .then(([prof, active, ended]) => {
        setProfile(prof.data);
        setElections([...(active.data || []), ...(ended.data || [])]);
      })
      .catch(() => setToast({ show: true, message: 'Failed to load data', type: 'error' }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedElection?.id) return;
    api.get('/user/candidates', { params: { electionId: selectedElection.id } })
      .then((res) => setCandidates(res.data))
      .catch(() => setCandidates([]));
    api.get('/user/has-voted', { params: { electionId: selectedElection.id } })
      .then((res) => setHasVoted(res.data?.voted ?? false))
      .catch(() => setHasVoted(false));
  }, [selectedElection]);

  const showToast = (message, type = 'info') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ ...toast, show: false }), 4000);
  };

  const handleVote = async (candidateId) => {
    if (!selectedElection?.id || hasVoted) return;
    setVoting(true);
    try {
      await api.post('/user/vote', { candidateId, electionId: selectedElection.id });
      setHasVoted(true);
      showToast('Vote cast successfully!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to cast vote', 'error');
    } finally {
      setVoting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center py-20"><LoadingSpinner /></div>
      </Layout>
    );
  }

  const activeElections = elections.filter((e) => e.status === 'ACTIVE');
  const endedElections = elections.filter((e) => e.status === 'ENDED');

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-display font-bold mb-6"
        >
          Welcome, {profile?.name || user?.name}
        </motion.h1>

        {!user?.approved && (
          <div className="card p-4 mb-6 bg-amber-50 border-amber-200">
            <p className="text-amber-800">Your account is pending admin approval. You can view elections but cannot vote until approved.</p>
          </div>
        )}

        <div className="grid gap-6">
          <section>
            <h2 className="text-lg font-semibold mb-3">Active Elections</h2>
            {activeElections.length === 0 ? (
              <p className="text-slate-500">No active elections.</p>
            ) : (
              <div className="space-y-2">
                {activeElections.map((e) => (
                  <motion.div
                    key={e.id}
                    whileHover={{ scale: 1.01 }}
                    className={`card p-4 cursor-pointer ${selectedElection?.id === e.id ? 'ring-2 ring-primary-500' : ''}`}
                    onClick={() => setSelectedElection(e)}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{e.title}</span>
                      <span className="text-sm text-emerald-600">ACTIVE</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </section>

          {selectedElection && (
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h2 className="text-lg font-semibold mb-3">Candidates — {selectedElection.title}</h2>
              {candidates.length === 0 ? (
                <p className="text-slate-500">Loading candidates...</p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {candidates.map((c) => (
                    <div key={c.id} className="card p-4">
                      <div className="flex gap-4">
                        {c.photoUrl ? (
                          <img src={c.photoUrl} alt="" className="w-16 h-16 rounded-xl object-cover" />
                        ) : (
                          <div className="w-16 h-16 rounded-xl bg-slate-200 flex items-center justify-center text-2xl">👤</div>
                        )}
                        <div className="flex-1">
                          <h3 className="font-semibold">{c.name}</h3>
                          <p className="text-sm text-slate-600">{c.partyName}</p>
                          {c.manifesto && <p className="text-sm text-slate-500 mt-1 line-clamp-2">{c.manifesto}</p>}
                          {selectedElection.status === 'ACTIVE' && user?.approved && (
                            <button
                              onClick={() => handleVote(c.id)}
                              disabled={hasVoted || voting}
                              className="btn-primary mt-2 text-sm"
                            >
                              {hasVoted ? 'Already Voted' : 'Vote'}
                            </button>
                          )}
                          {selectedElection.status === 'ENDED' && c.voteCount != null && (
                            <p className="text-sm font-medium text-primary-600 mt-2">Votes: {c.voteCount}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.section>
          )}

          <section>
            <h2 className="text-lg font-semibold mb-3">Ended Elections</h2>
            {endedElections.length === 0 ? (
              <p className="text-slate-500">No ended elections.</p>
            ) : (
              <div className="space-y-2">
                {endedElections.map((e) => (
                  <Link key={e.id} to={`/results/${e.id}`}>
                    <motion.div
                      whileHover={{ scale: 1.01 }}
                      className="card p-4 flex justify-between items-center"
                    >
                      <span className="font-medium">{e.title}</span>
                      <span className="text-sm text-slate-500">View Results</span>
                    </motion.div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {toast.show && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'} text-white`}>
          {toast.message}
        </div>
      )}
    </Layout>
  );
}
