import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Camera, Clock, Gift, User as UserIcon, Shield, Recycle, LogOut, Leaf } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const MainLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-20 md:pb-0">
      {/* Top Glass Navigation Header */}
      <header className="sticky top-0 z-40 glass-nav px-4 lg:px-8 py-3.5 flex items-center justify-between shadow-sm">
        <Link to="/dashboard" className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center shadow-md shadow-emerald-500/20 text-white font-bold text-xl">
            <Recycle className="w-5 h-5" />
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-800 bg-clip-text text-transparent">
              Recycle Intel
            </span>
            <span className="hidden sm:inline-block ml-2 text-xs font-semibold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full">
              AI Recycling Ecosystem
            </span>
          </div>
        </Link>

        {/* User Stats & Navigation Links */}
        <div className="flex items-center gap-3">
          {user && (
            <>
              {/* Role Switch Shortcut */}
              {user.role === 'RECYCLING_AGENT' && (
                <Link to="/recycler/dashboard" className="hidden sm:flex items-center gap-1.5 text-xs font-semibold bg-teal-600 text-white px-3 py-1.5 rounded-lg hover:bg-teal-700 transition">
                  <Recycle className="w-3.5 h-3.5" /> Recycler Portal
                </Link>
              )}
              {user.role === 'ADMIN' && (
                <Link to="/admin/dashboard" className="hidden sm:flex items-center gap-1.5 text-xs font-semibold bg-slate-900 text-white px-3 py-1.5 rounded-lg hover:bg-slate-800 transition">
                  <Shield className="w-3.5 h-3.5" /> Admin Portal
                </Link>
              )}

              {/* User Profile Badge & Logout */}
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-700 text-sm">
                  {user.name.charAt(0)}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-xs font-bold text-slate-800 leading-tight">{user.name}</p>
                  <p className="text-[10px] text-slate-500 capitalize">{user.role.toLowerCase().replace('_', ' ')}</p>
                </div>
                <button
                  onClick={() => { logout(); navigate('/'); }}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-100 transition"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Main Outlet Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation Bar (PWA Style) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200 md:hidden px-4 py-2 flex justify-around items-center shadow-lg">
        <Link
          to="/dashboard"
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold transition ${
            isActive('/dashboard') ? 'text-emerald-600' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </Link>
        <Link
          to="/scan"
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold transition relative -top-3 ${
            isActive('/scan') ? 'text-emerald-600' : 'text-slate-600'
          }`}
        >
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-emerald-600/30">
            <Camera className="w-6 h-6" />
          </div>
          <span>Scan</span>
        </Link>
        <Link
          to="/requests"
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold transition ${
            isActive('/requests') ? 'text-emerald-600' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Clock className="w-5 h-5" />
          <span>Requests</span>
        </Link>
        <Link
          to="/rewards"
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold transition ${
            isActive('/rewards') ? 'text-emerald-600' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Gift className="w-5 h-5" />
          <span>Rewards</span>
        </Link>
      </nav>
    </div>
  );
};
