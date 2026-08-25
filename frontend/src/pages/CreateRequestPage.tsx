import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, Recycle, CheckCircle2, AlertCircle } from 'lucide-react';
import { Partner, Product } from '../types';
import { PartnerService, ProductService, RequestService } from '../services/api';

export const CreateRequestPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const partnerId = searchParams.get('partner_id');

  const [partner, setPartner] = useState<Partner | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [description, setDescription] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('10:00');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const userProds = await ProductService.getProducts();
        setProducts(userProds);
        if (userProds.length > 0) {
          setSelectedProductId(userProds[0].id);
        }

        if (partnerId) {
          const part = await PartnerService.getById(partnerId);
          setPartner(part);
        }
      } catch (err) {
        console.error("Failed to load request setup data:", err);
      }
    };
    loadData();
  }, [partnerId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId || !partnerId) {
      setError('Please select a product and recycling agent.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const scheduledAt = scheduledDate ? new Date(`${scheduledDate}T${scheduledTime}`).toISOString() : undefined;
      const created = await RequestService.create({
        product_id: selectedProductId,
        partner_id: partnerId,
        request_type: 'RECYCLE',
        description,
        scheduled_at: scheduledAt
      });

      navigate(`/requests/${created.id}`);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit recycling booking request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Book Recycling Agent Pickup</h1>
        <p className="text-xs text-slate-500">Schedule doorstep handover of your recyclable product & claim predicted Eco-Points</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-xs rounded-2xl flex items-center gap-2 border border-red-200">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Selected Provider Card Summary */}
      {partner && (
        <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-md border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-400">
              Selected Recycling Agent
            </span>
            <h3 className="text-lg font-extrabold mt-1">{partner.business_name}</h3>
            <p className="text-xs text-slate-400 mt-0.5">{partner.address}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-teal-600 flex items-center justify-center text-white font-bold text-xl">
            <Recycle className="w-6 h-6" />
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
        {/* Product Selection */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Select Item for Recycling Handover</label>
          <select
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white font-semibold"
          >
            {products.length === 0 && <option value="">No products available (Scan an item first)</option>}
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.category} ({p.brand || 'Unspecified'} {p.model || ''}) — {p.condition}
              </option>
            ))}
          </select>
        </div>

        {/* Instructions / Notes */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Handover Notes / Instructions</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Doorstep location details, preferred contact hours, or batch notes..."
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        {/* Date & Time Picker */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Date</label>
            <input
              type="date"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Time</label>
            <input
              type="time"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-emerald-600/25 transition flex items-center justify-center gap-2"
        >
          {submitting ? 'Submitting Recycling Booking...' : <><CheckCircle2 className="w-5 h-5" /> Book Recycling Agent</>}
        </button>
      </form>
    </div>
  );
};
