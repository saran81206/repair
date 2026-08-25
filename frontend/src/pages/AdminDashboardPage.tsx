import React, { useEffect, useState } from 'react';
import { Shield, Users, Layers, Wrench, Recycle, Award, CheckCircle2, XCircle, RefreshCw, BarChart3 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { AdminStats, Partner, ServiceRequest } from '../types';
import { AdminService } from '../services/api';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<AdminStats>({
    total_users: 0,
    total_products_analyzed: 0,
    total_repairs: 0,
    total_recycling: 0,
    verified_partners: 0,
    eco_points_issued: 0,
    completed_requests: 0
  });

  const [partners, setPartners] = useState<Partner[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [st, parts, reqs] = await Promise.all([
        AdminService.getStats(),
        AdminService.getPartners(),
        AdminService.getRequests()
      ]);
      setStats(st);
      setPartners(parts);
      setRequests(reqs);
    } catch (err) {
      console.error("Failed to load admin dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleToggleVerify = async (partnerId: string, currentStatus: boolean) => {
    try {
      await AdminService.toggleVerifyPartner(partnerId, !currentStatus);
      setMessage(`Partner verification updated.`);
      await loadAdminData();
    } catch (err) {
      console.error("Failed to toggle verification:", err);
    }
  };

  const chartData = [
    { name: 'Repairs', count: stats.total_repairs },
    { name: 'Recycling', count: stats.total_recycling },
    { name: 'Completed', count: stats.completed_requests },
    { name: 'Partners', count: stats.verified_partners },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Shield className="w-6 h-6 text-indigo-600" /> Platform Governance & Analytics
          </h1>
          <p className="text-xs text-slate-500">Monitor circular economy metrics, partner verification queue & audit logs</p>
        </div>

        <button
          onClick={loadAdminData}
          className="px-4 py-2 bg-white border border-slate-300 text-slate-700 text-xs font-bold rounded-xl shadow-sm hover:bg-slate-50 flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Metrics
        </button>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-2xl border border-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold text-slate-500">Total Users</span>
          <p className="text-3xl font-black text-slate-900 mt-1">{stats.total_users}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold text-slate-500">Products Analyzed</span>
          <p className="text-3xl font-black text-slate-900 mt-1">{stats.total_products_analyzed}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold text-slate-500">Eco-Points Issued</span>
          <p className="text-3xl font-black text-emerald-600 mt-1">{stats.eco_points_issued} pts</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold text-slate-500">Verified Partners</span>
          <p className="text-3xl font-black text-slate-900 mt-1">{stats.verified_partners}</p>
        </div>
      </div>

      {/* Analytics Chart & Partner Verification Queue */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600" /> Platform Volume Breakdown
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#059669" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Partner Verification Queue */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="font-extrabold text-slate-900 text-base">Partner Verification Portal</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                  <th className="pb-3">Business Name</th>
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Address</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {partners.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="py-3 font-bold text-slate-900">{p.business_name}</td>
                    <td className="py-3"><span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">{p.type}</span></td>
                    <td className="py-3 text-slate-500 max-w-xs truncate">{p.address}</td>
                    <td className="py-3">
                      {p.verified ? (
                        <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">✓ Verified</span>
                      ) : (
                        <span className="text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded-full">Pending</span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => handleToggleVerify(p.id, p.verified)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                          p.verified ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {p.verified ? 'Unverify' : 'Approve Partner'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
