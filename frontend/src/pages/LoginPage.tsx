import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, LogIn, AlertCircle, Recycle, Shield, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedUser = await login(email, password);
      if (loggedUser.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else if (loggedUser.role === 'RECYCLING_AGENT') {
        navigate('/recycler/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full glass-card rounded-3xl p-8 shadow-xl border border-white/80">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold text-2xl mx-auto mb-3 shadow-lg shadow-emerald-600/30">
            <Leaf className="w-6 h-6 fill-white/20" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">Welcome Back</h2>
          <p className="text-xs text-slate-500 mt-1">Log in to manage recycling pickups & eco-rewards</p>
        </div>

        {/* Quick Demo Login Shortcuts */}
        <div className="mb-6 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 text-center">
            ⚡ Quick Demo Accounts (Click to Fill)
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleQuickLogin('user@example.com')}
              className="flex flex-col items-center p-2 bg-white rounded-xl border border-slate-200 text-center hover:border-emerald-500 transition"
            >
              <UserIcon className="w-4 h-4 text-emerald-600 mb-1" />
              <p className="text-xs font-bold text-slate-800">Consumer</p>
              <p className="text-[9px] text-slate-400">user@...</p>
            </button>
            <button
              onClick={() => handleQuickLogin('recycler@example.com')}
              className="flex flex-col items-center p-2 bg-white rounded-xl border border-slate-200 text-center hover:border-teal-500 transition"
            >
              <Recycle className="w-4 h-4 text-teal-600 mb-1" />
              <p className="text-xs font-bold text-slate-800">Recycler</p>
              <p className="text-[9px] text-slate-400">recycler@...</p>
            </button>
            <button
              onClick={() => handleQuickLogin('admin@example.com')}
              className="flex flex-col items-center p-2 bg-white rounded-xl border border-slate-200 text-center hover:border-slate-800 transition"
            >
              <Shield className="w-4 h-4 text-slate-900 mb-1" />
              <p className="text-xs font-bold text-slate-800">Admin</p>
              <p className="text-[9px] text-slate-400">admin@...</p>
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 border border-red-200">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-600/25 transition flex items-center justify-center gap-2"
          >
            {loading ? 'Authenticating...' : <><LogIn className="w-4 h-4" /> Log In</>}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="font-bold text-emerald-600 hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};
