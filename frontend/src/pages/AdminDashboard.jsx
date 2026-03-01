import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { LoadingSpinner } from '../components/LoadingSpinner';
import Layout from '../components/Layout';

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [pendingCandidates, setPendingCandidates] = useState([]);
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });
  const [newElectionTitle, setNewElectionTitle] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([
      api.get('/admin/dashboard'),
      api.get('/admin/pending-users'),
      api.get('/admin/pending-candidates'),
      api.get('/admin/elections'),
    ])
      .then(([d, u, c, e]) => {
        setDashboard(d.data);
        setPendingUsers(u.data || []);
        setPendingCandidates(c.data || []);
        setElections(e.data || []);
      })
      .catch(() => setToast({ show: true, message: 'Failed to load', type: 'error' }))
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  const showToast = (message, type = 'info') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast((t) => ({ ...t, show: false })), 4000);
  };

  const approveUser = (id) => {
    setActionLoading(id);
    api.put(`/admin/approve-user/${id}`)
      .then(() => { showToast('User approved'); load(); })
      .catch(() => showToast('Failed', 'error'))
      .finally(() => setActionLoading(null));
  };

  const rejectUser = (id) => {
    setActionLoading(id);
    api.put(`/admin/reject-user/${id}`)
      .then(() => { showToast('User rejected'); load(); })
      .catch(() => showToast('Failed', 'error'))
      .finally(() => setActionLoading(null));
  };

  const approveCandidate = (id) => {
    setActionLoading(id);
    api.put(`/admin/approve-candidate/${id}`)
      .then(() => { showToast('Candidate approved'); load(); })
      .catch(() => showToast('Failed', 'error'))
      .finally(() => setActionLoading(null));
  };

  const rejectCandidate = (id) => {
    setActionLoading(id);
    api.put(`/admin/reject-candidate/${id}`)
      .then(() => { showToast('Candidate rejected'); load(); })
      .catch(() => showToast('Failed', 'error'))
      .finally(() => setActionLoading(null));
  };

  const startElection = (electionId) => {
    setActionLoading(`start-${electionId}`);
    api.post('/admin/start-election', { electionId })
      .then(() => { showToast('Election started'); load(); })
      .catch((e) => showToast(e.response?.data?.message || 'Failed', 'error'))
      .finally(() => setActionLoading(null));
  };

  const stopElection = (electionId) => {
    setActionLoading(`stop-${electionId}`);
    api.post('/admin/stop-election', { electionId })
      .then(() => { showToast('Election stopped'); load(); })
      .catch((e) => showToast(e.response?.data?.message || 'Failed', 'error'))
      .finally(() => setActionLoading(null));
  };

  const createElection = (e) => {
    e.preventDefault();
    if (!newElectionTitle.trim()) return;
    setActionLoading('create');
    api.post('/admin/elections', { title: newElectionTitle.trim() })
      .then(() => { showToast('Election created'); setNewElectionTitle(''); load(); })
      .catch(() => showToast('Failed', 'error'))
      .finally(() => setActionLoading(null));
  };

  if (loading && !dashboard) {
    return (
      <Layout>
        <div className="flex justify-center py-20"><LoadingSpinner /></div>
      </Layout>
    );
  }

  const results = dashboard?.results || [];
  const totalVotes = results.reduce((s, r) => s + (r.voteCount || 0), 0);

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-8">
        <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-2xl font-display font-bold">
          Admin Dashboard
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {[
            { label: 'Total Users', value: dashboard?.totalUsers ?? 0 },
            { label: 'Total Candidates', value: dashboard?.totalCandidates ?? 0 },
            { label: 'Total Votes', value: dashboard?.totalVotes ?? 0 },
            { label: 'Election Status', value: dashboard?.electionStatus ?? '—' },
          ].map((item, i) => (
            <div key={i} className="card p-4">
              <p className="text-sm text-slate-500">{item.label}</p>
              <p className="text-xl font-semibold">{item.value}</p>
            </div>
          ))}
        </motion.div>

        <section>
          <h2 className="text-lg font-semibold mb-3">Create Election</h2>
          <form onSubmit={createElection} className="flex gap-2 flex-wrap">
            <input
              type="text"
              value={newElectionTitle}
              onChange={(e) => setNewElectionTitle(e.target.value)}
              placeholder="Election title"
              className="input-field flex-1 min-w-[200px]"
            />
            <button type="submit" disabled={actionLoading === 'create'} className="btn-primary">
              Create
            </button>
          </form>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">Elections</h2>
          <div className="space-y-2">
            {elections.map((e) => (
              <div key={e.id} className="card p-4 flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium">{e.title}</span>
                <span className="text-sm text-slate-500">{e.status}</span>
                <div className="flex gap-2">
                  {e.status === 'DRAFT' && (
                    <button
                      onClick={() => startElection(e.id)}
                      disabled={!!actionLoading}
                      className="btn-primary text-sm"
                    >
                      Start
                    </button>
                  )}
                  {e.status === 'ACTIVE' && (
                    <button
                      onClick={() => stopElection(e.id)}
                      disabled={!!actionLoading}
                      className="btn-secondary text-sm"
                    >
                      Stop
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">Pending Users</h2>
          {pendingUsers.length === 0 ? (
            <p className="text-slate-500">None</p>
          ) : (
            <div className="space-y-2">
              {pendingUsers.map((u) => (
                <div key={u.id} className="card p-4 flex justify-between items-center flex-wrap gap-2">
                  <div>
                    <p className="font-medium">{u.name}</p>
                    <p className="text-sm text-slate-500">{u.email}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => approveUser(u.id)}
                      disabled={actionLoading === u.id}
                      className="btn-primary text-sm"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => rejectUser(u.id)}
                      disabled={actionLoading === u.id}
                      className="btn-secondary text-sm"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">Pending Candidates</h2>
          {pendingCandidates.length === 0 ? (
            <p className="text-slate-500">None</p>
          ) : (
            <div className="space-y-2">
              {pendingCandidates.map((c) => (
                <div key={c.id} className="card p-4 flex justify-between items-center flex-wrap gap-2">
                  <div>
                    <p className="font-medium">{c.name} — {c.partyName}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => approveCandidate(c.id)}
                      disabled={actionLoading === c.id}
                      className="btn-primary text-sm"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => rejectCandidate(c.id)}
                      disabled={actionLoading === c.id}
                      className="btn-secondary text-sm"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {results.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold mb-3">Results (Live / Last Ended)</h2>
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="text-left p-3">Candidate</th>
                      <th className="text-left p-3">Party</th>
                      <th className="text-right p-3">Votes</th>
                      <th className="text-right p-3">%</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r, i) => (
                      <tr key={i} className="border-t">
                        <td className="p-3 font-medium">{r.candidateName}</td>
                        <td className="p-3 text-slate-600">{r.partyName}</td>
                        <td className="p-3 text-right">{r.voteCount}</td>
                        <td className="p-3 text-right">{r.percentage}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-3 bg-slate-50 text-right font-medium">Total: {totalVotes} votes</div>
            </div>
          </section>
        )}
      </div>

      {toast.show && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'} text-white`}>
          {toast.message}
        </div>
      )}
    </Layout>
  );
}
