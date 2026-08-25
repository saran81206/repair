import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Sparkles, Recycle, ArrowRight, Edit2, Info, Leaf, Gift } from 'lucide-react';
import { AIAnalysisResult } from '../types';

export const AssessmentResultPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const stateResult = location.state?.result as AIAnalysisResult;
  const previewUrl = location.state?.previewUrl;

  const [result, setResult] = useState<AIAnalysisResult>(stateResult || {
    category: 'Glass Storage Jar',
    brand: 'Borosil',
    model: 'Airtight 500ml',
    visible_condition: 'Clean transparent glass container',
    possible_issue: 'Ready for thermal glass recycling',
    confidence: 0.95,
    recommended_action: 'RECYCLE',
    reason: 'Pure silicate glass container with 100% recycling efficiency.',
    predicted_points: 50,
    estimated_complexity: 'LOW'
  });

  const [editing, setEditing] = useState(false);
  const [editedCategory, setEditedCategory] = useState(result.category);
  const [editedIssue, setEditedIssue] = useState(result.possible_issue);

  const handleSaveCorrection = () => {
    setResult({
      ...result,
      category: editedCategory,
      possible_issue: editedIssue
    });
    setEditing(false);
  };

  const confidencePct = Math.round(result.confidence * 100);
  const points = result.predicted_points || 50;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="flex items-center justify-between">
        <div>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200">
            <Sparkles className="w-3.5 h-3.5" /> AI Vision & Points Prediction
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Recycling Assessment & Points Output</h1>
        </div>

        <button
          onClick={() => setEditing(!editing)}
          className="px-3.5 py-1.5 bg-white border border-slate-300 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 flex items-center gap-1.5"
        >
          <Edit2 className="w-3.5 h-3.5" /> {editing ? 'Cancel' : 'Edit Assessment'}
        </button>
      </div>

      {/* Main Assessment Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Left Column: Image, Confidence & Predicted Points Banner */}
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm text-center">
            {previewUrl ? (
              <img src={previewUrl} alt="Product" className="w-full h-48 object-cover rounded-2xl mb-3" />
            ) : (
              <div className="w-full h-48 rounded-2xl bg-slate-900 flex items-center justify-center text-5xl mb-3">
                🫙
              </div>
            )}
            <h3 className="font-bold text-slate-900 text-base">{result.category}</h3>
            <p className="text-xs text-slate-500">{result.brand} • {result.model}</p>
          </div>

          {/* Predicted Points Card */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-3xl p-5 shadow-lg space-y-1 text-center">
            <span className="text-[10px] font-extrabold uppercase tracking-widest bg-white/20 px-2.5 py-0.5 rounded-full">
              🎯 AI Predicted Eco-Points
            </span>
            <div className="text-3xl font-black tracking-tight pt-1">
              +{points} <span className="text-sm font-bold text-emerald-200">Points</span>
            </div>
            <p className="text-[11px] text-white/90">Will be credited upon recycler pickup verification</p>
          </div>

          {/* Visual Confidence Meter */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-600">AI Classification Accuracy</span>
              <span className="text-emerald-600">{confidencePct}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-teal-500 to-emerald-600 transition-all duration-500"
                style={{ width: `${confidencePct}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400">Based on material heuristics & computer vision</p>
          </div>
        </div>

        {/* Right Column: Recommendation & Rationale */}
        <div className="md:col-span-2 space-y-4">
          {/* Recommendation Card */}
          <div className="rounded-3xl p-6 border shadow-md text-white bg-gradient-to-r from-teal-900 to-emerald-900 border-teal-700">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-extrabold uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full text-white">
                Recommended Action
              </span>
              <span className="text-xs font-bold text-emerald-300">
                Eco Recovery Priority: HIGH
              </span>
            </div>

            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-3xl font-bold">
                ♻️
              </div>
              <div>
                <h2 className="text-3xl font-black tracking-tight">RECYCLE</h2>
                <p className="text-xs text-white/80">Optimal zero-landfill recycling pathway</p>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10">
              <h4 className="text-xs font-bold text-emerald-200 uppercase tracking-wider mb-1">Why Recycle this product?</h4>
              <p className="text-sm font-medium leading-relaxed">{result.reason}</p>
            </div>
          </div>

          {/* Item Condition & Details */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            {editing ? (
              <div className="space-y-3">
                <h4 className="font-bold text-xs text-slate-700">Manual Override Correction</h4>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Category</label>
                  <input
                    type="text"
                    value={editedCategory}
                    onChange={(e) => setEditedCategory(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Material / Condition Details</label>
                  <textarea
                    rows={2}
                    value={editedIssue}
                    onChange={(e) => setEditedIssue(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-xs"
                  />
                </div>
                <button
                  onClick={handleSaveCorrection}
                  className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl"
                >
                  Save Corrections
                </button>
              </div>
            ) : (
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Detected Material & Condition</h4>
                <p className="text-sm font-semibold text-slate-800 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {result.visible_condition} — {result.possible_issue}
                </p>
              </div>
            )}

            {/* Disclaimer */}
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-start gap-2 text-[11px] text-emerald-900">
              <Info className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Next Step:</strong> Choose a verified Recycling Agent according to your location to schedule a pickup or handover and receive your predicted <strong>+{points} Eco-Points</strong>.
              </span>
            </div>
          </div>

          {/* Next Step Action CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              to="/discover"
              className="flex-1 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2"
            >
              <Recycle className="w-5 h-5" />
              <span>Choose Recycler Agent by Location</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/dashboard"
              className="px-6 py-4 bg-white border border-slate-300 text-slate-700 font-bold text-sm rounded-2xl hover:bg-slate-50 text-center"
            >
              Save & Back
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
