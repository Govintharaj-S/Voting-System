import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/" className="text-xl font-display font-bold text-primary-600">VoteSecure</Link>
          <div className="flex items-center gap-4">
            {user && (
              <>
                <span className="text-sm text-slate-600">{user.name} ({user.role})</span>
                {user.role === 'ADMIN' && <Link to="/admin" className="text-sm text-primary-600 hover:underline">Admin</Link>}
                {user.role === 'CANDIDATE' && <Link to="/candidate" className="text-sm text-primary-600 hover:underline">Candidate</Link>}
                {user.role === 'USER' && (
                  <>
                    <Link to="/dashboard" className="text-sm text-primary-600 hover:underline">Dashboard</Link>
                    <Link to="/candidate/register" className="text-sm text-primary-600 hover:underline">Become Candidate</Link>
                  </>
                )}
                {!user.mobileVerified && <Link to="/verify-otp" className="text-sm text-amber-600 hover:underline">Verify OTP</Link>}
                <button type="button" onClick={handleLogout} className="text-sm text-slate-600 hover:text-slate-900">
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </nav>
      <main className="max-w-6xl mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}
