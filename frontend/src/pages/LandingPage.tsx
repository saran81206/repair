import React from 'react';
import { Link } from 'react-router-dom';
import { Recycle, ShieldCheck, Leaf, ArrowRight, Camera, Gift, CheckCircle2, MapPin } from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header Bar */}
      <header className="glass-nav sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-emerald-600/20">
            <Recycle className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-xl tracking-tight text-slate-900">Recycle Intel</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-semibold text-slate-700 hover:text-slate-900 px-4 py-2 rounded-lg hover:bg-slate-200/60 transition">
            Log In
          </Link>
          <Link to="/register" className="text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 px-5 py-2.5 rounded-xl shadow-md shadow-emerald-600/20 transition">
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 px-6 max-w-7xl mx-auto text-center lg:text-left grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/80 text-emerald-800 text-xs font-bold mb-6 border border-emerald-200">
            <Leaf className="w-3.5 h-3.5 text-emerald-600" /> AI-Powered Recycling & Eco-Points Ecosystem
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15] mb-6">
            Recycle Smart. <br />
            <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 bg-clip-text text-transparent">
              Predict Points & Book Agents
            </span>
          </h1>
          <p className="text-lg text-slate-600 mb-8 max-w-xl leading-relaxed">
            Upload a photo of your recyclable product (glass jars, e-waste, metals, plastic containers). Our AI predicts your item's Eco-Points value, matches you with verified local Recycling Agents on Google Maps, and credits rewards upon pickup verification!
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
            <Link to="/scan" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-base shadow-xl shadow-emerald-600/25 hover:shadow-emerald-600/40 transition hover:-translate-y-0.5">
              <Camera className="w-5 h-5" /> Upload Photo & Predict Points <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
            <Link to="/login" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-slate-300 text-slate-800 font-semibold hover:bg-slate-100 transition">
              Explore Demo Accounts
            </Link>
          </div>
        </div>

        {/* Hero Visual Card */}
        <div className="relative">
          <div className="glass-card rounded-3xl p-6 shadow-2xl border border-white/60 relative z-10 overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-teal-100 flex items-center justify-center text-teal-700 font-bold text-xl">
                  🫙
                </div>
                <div className="text-left">
                  <h3 className="font-bold text-slate-900 text-base">Borosil Glass Storage Jar</h3>
                  <p className="text-xs text-slate-500">AI Confidence: 95% • Glass Container</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-teal-600 text-white text-xs font-bold">
                RECYCLE
              </span>
            </div>

            <div className="space-y-3 text-left">
              <div className="bg-emerald-500/10 p-3.5 rounded-xl border border-emerald-500/20 text-emerald-900 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider block">Predicted Eco-Points</span>
                  <p className="text-2xl font-black text-emerald-700">+50 Points</p>
                </div>
                <Gift className="w-8 h-8 text-emerald-600" />
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/70 text-xs text-slate-700">
                <strong>Why Recycle:</strong> Pure silicate glass container suitable for thermal remanufacturing. 3 verified recycling agents nearby.
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Doorstep Pickup Available
                </div>
                <Link to="/discover" className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg shadow">
                  Book Recycler Agent
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="bg-white py-16 px-6 border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-3">How The Recycling Platform Works</h2>
            <p className="text-slate-600 text-sm max-w-lg mx-auto">From AI photo scanning to location-matched recycling agent booking and rewards.</p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-center">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xl mx-auto mb-4">1</div>
              <h3 className="font-bold text-slate-900 mb-2">Upload Photo</h3>
              <p className="text-xs text-slate-600 leading-relaxed">Capture a photo of glass jars, e-waste, metals, or plastic containers.</p>
            </div>
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-center">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xl mx-auto mb-4">2</div>
              <h3 className="font-bold text-slate-900 mb-2">AI Points Prediction</h3>
              <p className="text-xs text-slate-600 leading-relaxed">AI model classifies material and predicts Eco-Points value (e.g. 50 points).</p>
            </div>
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-center">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xl mx-auto mb-4">3</div>
              <h3 className="font-bold text-slate-900 mb-2">Location Booking</h3>
              <p className="text-xs text-slate-600 leading-relaxed">Find and book verified Recycling Agents near your location on Google Maps.</p>
            </div>
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-center">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xl mx-auto mb-4">4</div>
              <h3 className="font-bold text-slate-900 mb-2">Points & Rewards</h3>
              <p className="text-xs text-slate-600 leading-relaxed">Recycler confirms pickup, awards predicted points, and you redeem rewards!</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-slate-900 text-slate-400 text-center py-6 border-t border-slate-800 text-xs">
        <p>© 2026 Recycle Intel — Smart AI Recycling & Eco-Points Ecosystem.</p>
      </footer>
    </div>
  );
};
