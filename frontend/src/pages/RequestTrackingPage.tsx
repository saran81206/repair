import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, CheckCircle2, ShieldCheck, ArrowLeft, AlertCircle, Wrench, Recycle, QrCode, Key, Leaf } from 'lucide-react';
import { ServiceRequest, RequestStatus } from '../types';
import { RequestService, VerificationService } from '../services/api';

const TRACKING_STEPS: { status: RequestStatus; label: string }[] = [
  { status: 'PENDING', label: 'Request Submitted' },
  { status: 'ACCEPTED', label: 'Partner Accepted' },
  { status: 'SCHEDULED', label: 'Scheduled' },
  { status: 'IN_PROGRESS', label: 'In Progress' },
  { status: 'COMPLETED', label: 'Service Completed' },
  { status: 'VERIFICATION_PENDING', label: 'Verification Pending' },
  { status: 'VERIFIED', label: 'Verified & Eco-Points Credited' },
];

export const RequestTrackingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [otpCode, setOtpCode] = useState<string | null>(null);
  const [qrToken, setQrToken] = useState<string | null>(null);
  const [inputCode, setInputCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verMessage, setVerMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRequest = async () => {
      if (!id) return;
      try {
        const req = await RequestService.getById(id);
        setRequest(req);
      } catch (err) {
        console.error("Error fetching request details:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRequest();
  }, [id]);

  const handleGenerateVerification = async (method: 'OTP' | 'QR') => {
    if (!id) return;
    setError('');
    try {
      const data = await VerificationService.sendCode(id, method);
      setOtpCode(data.otp_code || null);
      setQrToken(data.qr_payload || null);
      setShowVerificationModal(true);
      // Refresh request status
      const updated = await RequestService.getById(id);
      setRequest(updated);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to generate verification code.');
    }
  };

  const handleConfirmVerification = async () => {
    if (!id || !inputCode) return;
    setVerifying(true);
    setError('');
    setVerMessage('');

    try {
      const res = await VerificationService.confirmCode(id, inputCode);
      setVerMessage(res.message);
      // Refresh request
      const updated = await RequestService.getById(id);
      setRequest(updated);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Verification code failed.');
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-xs text-slate-500">Loading service request tracking...</div>;
  }

  if (!request) {
    return <div className="text-center py-20 text-xs text-red-500">Service request not found.</div>;
  }

  const currentStepIdx = TRACKING_STEPS.findIndex(s => s.status === request.status);
  const isVerified = request.status === 'VERIFIED';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/dashboard" className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <span className={`px-3 py-1 rounded-full text-xs font-extrabold border ${
          isVerified ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-amber-100 text-amber-800 border-amber-300'
        }`}>
          Status: {request.status}
        </span>
      </div>

      {/* Main Status Header Card */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
            {request.request_type} TRACKING ID: #{request.id.slice(0, 8)}
          </span>
          <h1 className="text-2xl font-extrabold mt-1">{request.product?.category || 'Service Item'}</h1>
          <p className="text-xs text-slate-400 mt-1">Provider: {request.partner?.business_name || 'Verified Center'}</p>
        </div>

        {/* Verification Trigger CTA */}
        {!isVerified && (
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <button
              onClick={() => handleGenerateVerification('OTP')}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5"
            >
              <Key className="w-4 h-4" /> View Customer OTP Code
            </button>
            <button
              onClick={() => handleGenerateVerification('QR')}
              className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5"
            >
              <QrCode className="w-4 h-4" /> Display Handover QR Code
            </button>
          </div>
        )}
      </div>

      {/* Visual Timeline Bar */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <h2 className="font-extrabold text-slate-900 text-lg">Service Status Timeline</h2>

        <div className="relative border-l-2 border-slate-200 ml-4 space-y-6 pl-6">
          {TRACKING_STEPS.map((step, idx) => {
            const isDone = currentStepIdx >= idx || isVerified;
            const isCurrent = currentStepIdx === idx;

            return (
              <div key={step.status} className="relative">
                {/* Timeline Dot */}
                <div className={`absolute -left-[31px] top-0 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold transition ${
                  isDone
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow'
                    : 'bg-white border-slate-300 text-slate-400'
                }`}>
                  {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                </div>

                <div>
                  <h4 className={`text-sm font-extrabold ${isDone ? 'text-slate-900' : 'text-slate-400'}`}>
                    {step.label}
                  </h4>
                  {isCurrent && (
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">
                      Current Active Phase • Provider will update upon next action
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Verification Modal Popup */}
      {showVerificationModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" /> Completion Verification
              </h3>
              <button onClick={() => setShowVerificationModal(false)} className="text-slate-400 hover:text-slate-600 font-bold text-sm">
                ✕
              </button>
            </div>

            {/* Display OTP or QR Token */}
            {otpCode && (
              <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 text-center">
                <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block mb-1">Your Verification OTP Code</span>
                <span className="text-3xl font-black tracking-widest text-emerald-700 font-mono">{otpCode}</span>
                <p className="text-[11px] text-emerald-900 mt-2">Share this code with your service partner upon job completion.</p>
              </div>
            )}

            {qrToken && (
              <div className="bg-slate-900 text-white p-6 rounded-2xl text-center border border-slate-800">
                <QrCode className="w-16 h-16 text-emerald-400 mx-auto mb-2" />
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest block mb-1">Handover Signed Token</span>
                <p className="text-xs font-mono text-slate-300 break-all">{qrToken}</p>
                <p className="text-[10px] text-slate-400 mt-2">Scan with Partner App to verify service completion instant credit.</p>
              </div>
            )}

            {/* Manual Verification Input */}
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <label className="block text-xs font-bold text-slate-700">Enter Code to Confirm Verification</label>
              <input
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                placeholder="Enter 6-digit OTP or token..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-center focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />

              {error && <p className="text-xs text-red-600 font-semibold">{error}</p>}
              {verMessage && <p className="text-xs text-emerald-700 font-bold">{verMessage}</p>}

              <button
                onClick={handleConfirmVerification}
                disabled={verifying}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-xl shadow transition"
              >
                {verifying ? 'Verifying...' : 'Validate Code & Claim Eco-Points'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
