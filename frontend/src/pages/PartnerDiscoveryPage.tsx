import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { MapPin, List, Map as MapIcon, ShieldCheck, Star, Phone, Filter, ArrowRight, Recycle, Navigation, Compass } from 'lucide-react';
import { Partner } from '../types';
import { PartnerService } from '../services/api';

export const PartnerDiscoveryPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<'LIST' | 'MAP'>('LIST');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'DISTANCE' | 'RATING'>('DISTANCE');
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);

  // User location state (Default to Delhi coordinates 28.6139, 77.2090)
  const [userLat, setUserLat] = useState<number>(28.6139);
  const [userLng, setUserLng] = useState<number>(77.2090);
  const [locName, setLocName] = useState<string>('Delhi / NCR (Default Location)');
  const [detecting, setDetecting] = useState<boolean>(false);

  const fetchPartners = async (lat: number, lng: number) => {
    setLoading(true);
    try {
      const data = await PartnerService.getNearby(lat, lng, 'RECYCLING');
      setPartners(data);
    } catch (err) {
      console.error("Failed to load recycling partners:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartners(userLat, userLng);
  }, [userLat, userLng]);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserLat(lat);
        setUserLng(lng);
        setLocName(`Detected Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
        setDetecting(false);
      },
      (err) => {
        console.warn("Location permission denied or unavailable:", err.message);
        alert("Unable to retrieve precise location. Using default city coordinates.");
        setDetecting(false);
      }
    );
  };

  const filteredPartners = partners.filter(p => {
    if (categoryFilter === 'ALL') return true;
    if (!p.service_categories) return true;
    return p.service_categories.some(cat => cat.toLowerCase().includes(categoryFilter.toLowerCase()));
  });

  const sortedPartners = [...filteredPartners].sort((a, b) => {
    if (sortBy === 'RATING') return b.rating - a.rating;
    return (a.distance_km || 0) - (b.distance_km || 0);
  });

  // Dynamic Google Maps Embed URL based on user location & active recycler pins
  const gmapSrc = `https://maps.google.com/maps?q=${userLat},${userLng}&z=13&output=embed`;

  return (
    <div className="space-y-6">
      {/* Header & Controls Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Recycle className="w-6 h-6 text-teal-600" /> Recycling Agents & Map Network
          </h1>
          <p className="text-xs text-slate-500">Discover verified recycling collection hubs near your location</p>
        </div>

        {/* View Mode Toggle & Location Detector */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleDetectLocation}
            disabled={detecting}
            className="px-3.5 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-2xl hover:bg-emerald-100 transition flex items-center gap-1.5"
          >
            <Navigation className="w-3.5 h-3.5 text-emerald-600" />
            <span>{detecting ? 'Detecting...' : 'Detect My Location'}</span>
          </button>

          <div className="flex items-center gap-1 bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
            <button
              onClick={() => setViewMode('LIST')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                viewMode === 'LIST' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-4 h-4" /> List View
            </button>
            <button
              onClick={() => setViewMode('MAP')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                viewMode === 'MAP' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapIcon className="w-4 h-4" /> Google Map
            </button>
          </div>
        </div>
      </div>

      {/* Location Status Bar */}
      <div className="bg-emerald-900 text-white rounded-2xl px-4 py-3 flex items-center justify-between text-xs border border-emerald-800">
        <span className="flex items-center gap-2 font-medium">
          <Compass className="w-4 h-4 text-emerald-400" /> Current Search Location: <strong>{locName}</strong>
        </span>
        <span className="text-[11px] text-emerald-300 font-mono">Lat: {userLat.toFixed(4)}, Lng: {userLng.toFixed(4)}</span>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Category:
          </span>
          <button
            onClick={() => setCategoryFilter('ALL')}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
              categoryFilter === 'ALL' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Recyclers
          </button>
          <button
            onClick={() => setCategoryFilter('glass')}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
              categoryFilter === 'glass' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            🫙 Glass & Jars
          </button>
          <button
            onClick={() => setCategoryFilter('e-waste')}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
              categoryFilter === 'e-waste' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            📱 E-Waste & Electronics
          </button>
          <button
            onClick={() => setCategoryFilter('metals')}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
              categoryFilter === 'metals' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            🥫 Metals & Scrap
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500">Sort By:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-1 bg-slate-100 rounded-xl text-xs font-bold border border-slate-200 focus:outline-none"
          >
            <option value="DISTANCE">Nearest Distance</option>
            <option value="RATING">Highest Rating</option>
          </select>
        </div>
      </div>

      {/* Main View Area: Interactive Google Map or Partner Cards List */}
      {viewMode === 'MAP' ? (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Embedded Google Map */}
          <div className="lg:col-span-2 bg-slate-900 rounded-3xl overflow-hidden shadow-xl border border-slate-800 h-[480px] relative">
            <iframe
              title="Google Maps Recycler Discovery"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              allowFullScreen
              src={gmapSrc}
            />
          </div>

          {/* Recyclers List on Map View */}
          <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nearby Agents ({sortedPartners.length})</h3>
            {sortedPartners.map(p => (
              <div key={p.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-500 transition">
                <div className="flex items-start justify-between">
                  <h4 className="font-extrabold text-sm text-slate-900">{p.business_name}</h4>
                  <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">★ {p.rating}</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">{p.address}</p>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-700">📍 {p.distance_km || 1.2} km away</span>
                  <button
                    onClick={() => navigate(`/create-request?partner_id=${p.id}`)}
                    className="px-3 py-1 bg-emerald-600 text-white font-bold text-xs rounded-xl"
                  >
                    Book Recycler
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {sortedPartners.map((partner) => (
            <div key={partner.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider mb-1 bg-teal-100 text-teal-800">
                      ♻️ Verified Recycling Agent
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-1.5">
                      {partner.business_name}
                      {partner.verified && (
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      )}
                    </h3>
                  </div>
                  <span className="flex items-center gap-1 text-xs font-extrabold text-amber-600 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {partner.rating}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mb-3">{partner.description}</p>

                <div className="space-y-1 text-xs text-slate-500">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span>{partner.address} • <strong className="text-emerald-700">{partner.distance_km || 2.4} km away</strong></span>
                  </p>
                  {partner.phone && (
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span>{partner.phone}</span>
                    </p>
                  )}
                </div>

                {/* Categories */}
                {partner.service_categories && partner.service_categories.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {partner.service_categories.map((cat, idx) => (
                      <span key={idx} className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md capitalize">
                        {cat.replace('_', ' ')}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${partner.latitude},${partner.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg hover:bg-emerald-100 flex items-center gap-1"
                >
                  📍 Open Google Directions
                </a>
                <button
                  onClick={() => navigate(`/create-request?partner_id=${partner.id}`)}
                  className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1"
                >
                  Book Recycler Agent <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
