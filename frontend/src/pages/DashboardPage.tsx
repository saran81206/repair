import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Gift, Clock, MapPin, Leaf, ChevronRight, ArrowUpRight, Recycle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ServiceRequest, EcoPointsBalance, Partner, Product } from '../types';
import { RequestService, EcoRewardService, PartnerService, ProductService } from '../services/api';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [balance, setBalance] = useState<EcoPointsBalance>({ total_points: 0, earned_points: 0, redeemed_points: 0 });
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [nearbyPartners, setNearbyPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [balData, reqData, prodData, partData] = await Promise.all([
          EcoRewardService.getBalance(),
          RequestService.getAll(),
          ProductService.getProducts(),
          PartnerService.getNearby(user?.latitude || 28.6139, user?.longitude || 77.2090, 'RECYCLING')
        ]);
        setBalance(balData);
        setRequests(reqData);
        setProducts(prodData);
        setNearbyPartners(partData.slice(0, 3));
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, [user]);

  const activeRequests = requests.filter(r => !['VERIFIED', 'CANCELLED', 'REJECTED'].includes(r.status));

  return (
    <div className="space-y-8">
      {/* Greeting Banner */}
      <div className="glass-card rounded-3xl p-6 lg:p-8 border border-white/80 shadow-md relative overflow-hidden bg-gradient-to-r from-emerald-900 to-slate-900 text-white">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <span className="inline-block text-xs font-bold text-teal-400 bg-teal-500/20 px-3 py-1 rounded-full mb-2">
              Smart AI Recycling & Rewards Ecosystem
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Hello, {user?.name || 'Eco Advocate'} 👋
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-lg">
              Upload photos of recyclable items, get instant AI eco-points predictions, book location-matched recycling agents, and redeem environmental rewards!
            </p>
          </div>

          {/* Primary CTA Button */}
          <Link
            to="/scan"
            className="w-full md:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black text-sm shadow-xl shadow-emerald-500/30 hover:scale-105 transition transform"
          >
            <Camera className="w-5 h-5 text-slate-950" />
            <span>Upload Photo & Predict Points</span>
          </Link>
        </div>
      </div>

      {/* Overview Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Eco Points Card */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Leaf className="w-5 h-5" />
            </div>
            <Link to="/rewards" className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-0.5">
              Redeem Rewards <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <span className="text-xs font-semibold text-slate-500">Eco-Points Balance</span>
          <p className="text-3xl font-black text-slate-900 mt-1">{balance.total_points} <span className="text-sm font-semibold text-emerald-600">pts</span></p>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Total Lifetime: <strong>{balance.earned_points}</strong></span>
            <span>Redeemed: <strong>{balance.redeemed_points}</strong></span>
          </div>
        </div>

        {/* Active Requests Card */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <Link to="/requests" className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-0.5">
              View All <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <span className="text-xs font-semibold text-slate-500">Active Recycling Pickups</span>
          <p className="text-3xl font-black text-slate-900 mt-1">{activeRequests.length}</p>
          <p className="text-xs text-slate-500 mt-3 pt-3 border-t border-slate-100">
            {activeRequests.length > 0 ? `Ongoing pickup status: ${activeRequests[0].status}` : 'No active recycling requests.'}
          </p>
        </div>

        {/* Nearby Services Card */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <Link to="/discover" className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-0.5">
              Explore Google Map <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <span className="text-xs font-semibold text-slate-500">Nearby Recycling Agents</span>
          <p className="text-3xl font-black text-slate-900 mt-1">{nearbyPartners.length}</p>
          <p className="text-xs text-slate-500 mt-3 pt-3 border-t border-slate-100">
            Matched to your location radius
          </p>
        </div>
      </div>

      {/* Active Requests List / Timeline */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Active Recycling Handover Jobs</h2>
            <p className="text-xs text-slate-500">Track recycler booking status & handover OTP</p>
          </div>
          <Link to="/requests" className="text-xs font-bold text-emerald-600 hover:underline">
            All Requests
          </Link>
        </div>

        {activeRequests.length === 0 ? (
          <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-600">No active recycling bookings right now.</p>
            <Link to="/scan" className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl">
              Upload photo to get started
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {activeRequests.map((req) => (
              <div key={req.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
                    <Recycle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{req.product?.category || 'Recyclable Item'}</h3>
                    <p className="text-xs text-slate-500">{req.partner?.business_name || 'Verified Recycler'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                    {req.status}
                  </span>
                  <Link to={`/requests/${req.id}`} className="px-3 py-1.5 bg-white border border-slate-300 text-slate-800 font-semibold text-xs rounded-xl hover:bg-slate-100">
                    Track & OTP
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Nearby Recycling Agents Preview */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Nearby Verified Recycling Agents</h2>
            <p className="text-xs text-slate-500">Location-sorted recycling hubs & collection agents</p>
          </div>
          <Link to="/discover" className="text-xs font-bold text-emerald-600 hover:underline">
            View Interactive Map
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {nearbyPartners.map((p) => (
            <div key={p.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-md transition">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
                  RECYCLING
                </span>
                <span className="text-xs font-bold text-amber-600 flex items-center gap-0.5">
                  ★ {p.rating}
                </span>
              </div>
              <h3 className="font-bold text-sm text-slate-900">{p.business_name}</h3>
              <p className="text-xs text-slate-500 line-clamp-1 mt-1">{p.address}</p>
              <div className="mt-3 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
                <span className="text-emerald-700 font-bold">📍 {p.distance_km || 2.4} km away</span>
                <Link to={`/create-request?partner_id=${p.id}`} className="font-bold text-emerald-600 hover:underline">
                  Book Recycler
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
