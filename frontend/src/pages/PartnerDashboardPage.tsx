import React, { useEffect, useState } from 'react';
import { Wrench, CheckCircle2, Clock, XCircle, Key, QrCode, AlertCircle, RefreshCw } from 'lucide-react';
import { ServiceRequest } from '../types';
import { RequestService, VerificationService } from '../services/api';

export const PartnerDashboardPage: React.FC = () => {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'PENDING' | 'IN_PROGRESS' | 'COMPLETED'>('PENDING');
  const [statusUpdating, setStatusUpdating] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [selectedReqId, setSelectedReqId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadPartnerRequests = async () => {
    setLoading(true);
    try {
      const data = await RequestService.getAll();
      setRequests(data);
    } catch (err) {
      console.error("Failed to load partner requests:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPartnerRequests();
  }, []);

  const handleUpdateStatus = async (requestId: string, newStatus: string) => {
    setStatusUpdating(requestId);
    setError('');
    setMessage('');
    try {
      await RequestService.updateStatus(requestId, newStatus, `Updated by Partner Technician to ${newStatus}`);
      setMessage(`Status successfully updated to ${newStatus}`);
      await loadPartnerRequests();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Status update failed.');
    } finally {
      setStatusUpdating(null);
    }
  };

  const handleVerifyService = async (requestId: string) => {
    if (!verificationCode) return;
    setStatusUpdating(requestId);
    setError('');
    setMessage('');
    try {
      const res = await VerificationService.confirmCode(requestId, verificationCode);
      setMessage(res.message);
      setVerificationCode('');
      setSelectedReqId(null);
      await loadPartnerRequests();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid verification code.');
    } finally {
      setStatusUpdating(null);
    }
  };

  const filteredRequests = requests.filter(r => {
    if (activeTab === 'PENDING') return r.status === 'PENDING';
    if (activeTab === 'IN_PROGRESS') return ['ACCEPTED', 'SCHEDULED', 'IN_PROGRESS', 'VERIFICATION_PENDING'].includes(r.status);
    return ['COMPLETED', 'VERIFIED'].includes(r.status);
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Wrench className="w-6 h-6 text-emerald-400" /> Repair Partner Workbench
          </h1>
          <p className="text-xs text-slate-400">Manage incoming service bookings, update job status, and verify completions</p>
        </div>

        <button
          onClick={loadPartnerRequests}
          className="p-2.5 bg-slate-800 text-slate-300 hover:text-white rounded-xl border border-slate-700 text-xs font-bold flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Jobs
        </button>
      </div>

      {message && (
        <div className="p-4 bg-emerald-500/10 text-emerald-400 text-xs font-bold rounded-2xl border border-emerald-500/20 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-500/10 text-red-400 text-xs font-bold rounded-2xl border border-red-500/20 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('PENDING')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'PENDING' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          Incoming Pending Jobs ({requests.filter(r => r.status === 'PENDING').length})
        </button>
        <button
          onClick={() => setActiveTab('IN_PROGRESS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'IN_PROGRESS' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          Active Work Orders ({requests.filter(r => ['ACCEPTED', 'SCHEDULED', 'IN_PROGRESS', 'VERIFICATION_PENDING'].includes(r.status)).length})
        </button>
        <button
          onClick={() => setActiveTab('COMPLETED')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'COMPLETED' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          Verified History ({requests.filter(r => ['COMPLETED', 'VERIFIED'].includes(r.status)).length})
        </button>
      </div>

      {/* Requests Queue */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="text-center py-16 bg-slate-950 rounded-3xl border border-slate-800 text-slate-500 text-xs">
            No service requests found in tab '{activeTab.toLowerCase()}'.
          </div>
        ) : (
          filteredRequests.map((req) => (
            <div key={req.id} className="bg-slate-950 rounded-3xl p-6 border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                <div>
                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
                    ID: #{req.id.slice(0, 8)}
                  </span>
                  <h3 className="text-lg font-bold text-white mt-1">{req.product?.category || 'Service Request'}</h3>
                  <p className="text-xs text-slate-400">User ID: {req.user_id}</p>
                </div>
                <span className="self-start sm:self-center px-3 py-1 bg-slate-800 text-amber-400 border border-slate-700 text-xs font-bold rounded-full">
                  Status: {req.status}
                </span>
              </div>

              <div className="bg-slate-900/60 p-3.5 rounded-2xl border border-slate-800/60 text-xs text-slate-300">
                <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] block mb-1">Issue / Description</span>
                <p>{req.description || 'No additional notes specified by customer.'}</p>
              </div>

              {/* Action Toolbar based on status */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {req.status === 'PENDING' && (
                  <>
                    <button
                      onClick={() => handleUpdateStatus(req.id, 'ACCEPTED')}
                      disabled={statusUpdating === req.id}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow"
                    >
                      Accept Booking
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(req.id, 'REJECTED')}
                      disabled={statusUpdating === req.id}
                      className="px-4 py-2 bg-red-600/80 hover:bg-red-600 text-white font-bold text-xs rounded-xl"
                    >
                      Reject Request
                    </button>
                  </>
                )}

                {['ACCEPTED', 'SCHEDULED'].includes(req.status) && (
                  <button
                    onClick={() => handleUpdateStatus(req.id, 'IN_PROGRESS')}
                    disabled={statusUpdating === req.id}
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl"
                  >
                    Start Servicing (In Progress)
                  </button>
                )}

                {req.status === 'IN_PROGRESS' && (
                  <button
                    onClick={() => handleUpdateStatus(req.id, 'COMPLETED')}
                    disabled={statusUpdating === req.id}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl"
                  >
                    Mark Service Completed
                  </button>
                )}

                {['COMPLETED', 'VERIFICATION_PENDING'].includes(req.status) && (
                  <div className="w-full sm:w-auto flex items-center gap-2 bg-slate-900 p-2 rounded-2xl border border-slate-800">
                    <input
                      type="text"
                      placeholder="Enter customer OTP code..."
                      value={selectedReqId === req.id ? verificationCode : ''}
                      onChange={(e) => { setSelectedReqId(req.id); setVerificationCode(e.target.value); }}
                      className="px-3 py-1.5 bg-slate-950 border border-slate-800 text-white rounded-xl text-xs font-mono w-48 focus:outline-none"
                    />
                    <button
                      onClick={() => handleVerifyService(req.id)}
                      disabled={statusUpdating === req.id}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl"
                    >
                      Verify OTP
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
