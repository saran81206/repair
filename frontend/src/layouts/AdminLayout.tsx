import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Shield, Users, Layers, Award, LogOut, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AdminLayout: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Admin Header */}
      <header className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="text-slate-400 hover:text-white flex items-center gap-1 text-xs font-semibold">
            <ArrowLeft className="w-4 h-4" /> Consumer View
          </Link>
          <div className="h-4 w-px bg-slate-700" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h1 className="font-bold text-sm leading-tight text-white">Platform Administration</h1>
              <p className="text-[11px] text-slate-400">Governance, Verification & Reward Moderation</p>
            </div>
          </div>
        </div>

        <button
          onClick={() => { logout(); navigate('/login'); }}
          className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition text-xs flex items-center gap-1"
        >
          <LogOut className="w-4 h-4" /> Exit Portal
        </button>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Outlet />
      </main>
    </div>
  );
};
