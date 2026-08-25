import React, { useEffect, useState } from 'react';
import { Recycle, CheckCircle2, QrCode, MapPin, Truck, RefreshCw } from 'lucide-react';
import { ServiceRequest } from '../types';
import { RequestService, VerificationService } from '../services/api';

export const RecyclingAgentDashboardPage: React.FC = () => {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [inputToken, setInputToken] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadRequests = async () => {
    setLoading(true);
    try {
      const data = await RequestService.getAll();
      setRequests(data);
    } catch (err) {
      console.error("Error loading recycling jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleVerifyHandover = async (reqId: string) => {
    if (!inputToken) return;
    setError('');
    setMessage('');
    try {
      const res = await VerificationService.confirmCode(reqId, inputToken);
      setMessage(res.message);
      setInputToken('');
      await loadRequests();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Handover verification failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Recycle className="w-6 h-6 text-teal-400" /> Recycling & E-Waste Pickup Hub
          </h1>
          <p className="text-xs text-slate-400">Doorstep collection routes, handover verification, and scrap weight logs</p>
        </div>
        <button
          onClick={loadRequests}
          className="p-2.5 bg-slate-800 text-slate-300 hover:text-white rounded-xl border border-slate-700 text-xs font-bold flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Route
        </button>
      </div>

      {message && (
        <div className="p-4 bg-teal-500/10 text-teal-400 text-xs font-bold rounded-2xl border border-teal-500/20 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{message}</span>
        </div>
      )}

      {/* Collection Queue */}
      <div className="grid md:grid-cols-2 gap-6">
        {requests.length === 0 ? (
          <div className="md:col-span-2 text-center py-16 bg-slate-950 rounded-3xl border border-slate-800 text-slate-500 text-xs">
            No recycling collection requests found.
          </div>
        ) : (
          requests.map((req) => (
            <div key={req.id} className="bg-slate-950 rounded-3xl p-6 border border-slate-800 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-400">
                    E-WASTE PICKUP #{req.id.slice(0, 8)}
                  </span>
                  <span className="text-xs font-bold text-amber-400">{req.status}</span>
                </div>
                <h3 className="text-lg font-bold text-white">{req.product?.category || 'Legacy Appliance'}</h3>
                <p className="text-xs text-slate-400 mt-1">{req.description || 'Scrap recovery collection pickup'}</p>
              </div>

              {/* Handover Verification Box */}
              <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-3">
                <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                  <QrCode className="w-4 h-4 text-teal-400" /> Verify Collection Handover
                </span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter QR token or OTP..."
                    value={inputToken}
                    onChange={(e) => setInputToken(e.target.value)}
                    className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 text-white text-xs rounded-xl font-mono focus:outline-none"
                  />
                  <button
                    onClick={() => handleVerifyHandover(req.id)}
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl"
                  >
                    Confirm Pickup
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
