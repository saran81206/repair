import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Upload, X, AlertCircle, Sparkles, Check, FileText } from 'lucide-react';
import { AIService } from '../services/api';

export const ScanPage: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [symptoms, setSymptoms] = useState('');
  const [categoryHint, setCategoryHint] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (JPG, PNG, WEBP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be under 10MB.');
      return;
    }
    setError('');
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSampleImage = (sampleName: string, category: string, sym: string) => {
    const dummyBytes = new Uint8Array([0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, 0x00, 0x48, 0x00, 0x48, 0x00, 0x00, 0xFF, 0xD9]);
    const blob = new Blob([dummyBytes], { type: 'image/jpeg' });
    const filename = `${sampleName.toLowerCase().replace(/\s+/g, '_')}.jpg`;
    const file = new File([blob], filename, { type: 'image/jpeg' });

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(blob));
    setCategoryHint(category);
    setSymptoms(sym);
  };

  const handleAnalyze = async () => {
    if (!selectedFile && !symptoms) {
      setError('Please upload a product photo or specify item details for points prediction.');
      return;
    }

    setAnalyzing(true);
    setError('');

    try {
      const result = await AIService.analyzeProduct(
        selectedFile || undefined,
        undefined,
        symptoms,
        categoryHint
      );
      navigate('/assessment-result', { state: { result, previewUrl } });
    } catch (err: any) {
      if (err.response?.status === 401) {
        setError('Authentication required. Please log in to your account first before running AI points prediction.');
      } else if (!err.response) {
        setError('Cannot connect to backend server. Make sure the backend server (py -m app.main) is running on port 8000.');
      } else {
        setError(err.response?.data?.detail || 'AI points prediction failed. Please try again.');
      }
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">AI Product Recycling & Points Prediction</h1>
        <p className="text-xs text-slate-500 mt-1">Upload a photo of the item you are turning in (glass jar, e-waste, plastic, metal) to predict Eco-Points</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-xs rounded-2xl flex items-center gap-2 border border-red-200">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Upload Dropzone / Camera Area */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm text-center">
        {previewUrl ? (
          <div className="relative rounded-2xl overflow-hidden max-h-80 bg-slate-900 border border-slate-200">
            <img src={previewUrl} alt="Product Preview" className="w-full h-full object-contain mx-auto" />
            <button
              onClick={() => { setSelectedFile(null); setPreviewUrl(null); }}
              className="absolute top-3 right-3 p-2 bg-slate-900/80 text-white rounded-full hover:bg-slate-900 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-10 cursor-pointer transition bg-slate-50/50 hover:bg-emerald-50/30 flex flex-col items-center justify-center"
          >
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
              <Camera className="w-7 h-7" />
            </div>
            <p className="text-sm font-bold text-slate-800">Click to capture or upload photo of item</p>
            <p className="text-xs text-slate-500 mt-1">Supports Glass Jars, E-Waste, Metals, Plastics (JPG, PNG)</p>
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
            />
          </div>
        )}

        {/* Quick Demo Preset Buttons */}
        <div className="mt-4 pt-4 border-t border-slate-100 text-left">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Or test with demo item presets:</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleSampleImage('glass_jar', 'Glass Storage Jar', 'Airtight clean glass container')}
              className="px-3 py-1.5 bg-slate-100 hover:bg-emerald-100 hover:text-emerald-800 rounded-xl text-xs font-semibold text-slate-700 transition"
            >
              🫙 Glass Jar (50 Pts Preset)
            </button>
            <button
              type="button"
              onClick={() => handleSampleImage('iphone_13', 'Smartphone E-Waste', 'Cracked screen and degraded battery')}
              className="px-3 py-1.5 bg-slate-100 hover:bg-emerald-100 hover:text-emerald-800 rounded-xl text-xs font-semibold text-slate-700 transition"
            >
              📱 Old Smartphone (120 Pts Preset)
            </button>
            <button
              type="button"
              onClick={() => handleSampleImage('crt_tv', 'Legacy Cathode TV', 'Obsolete electronic CRT chassis')}
              className="px-3 py-1.5 bg-slate-100 hover:bg-emerald-100 hover:text-emerald-800 rounded-xl text-xs font-semibold text-slate-700 transition"
            >
              📺 Old CRT TV (80 Pts Preset)
            </button>
            <button
              type="button"
              onClick={() => handleSampleImage('metal_scrap', 'Scrap Aluminum Container', 'Pressed metal scrap cans')}
              className="px-3 py-1.5 bg-slate-100 hover:bg-emerald-100 hover:text-emerald-800 rounded-xl text-xs font-semibold text-slate-700 transition"
            >
              🥫 Metal Scrap (75 Pts Preset)
            </button>
          </div>
        </div>
      </div>

      {/* Symptoms & Optional Hints Form */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
          <FileText className="w-4 h-4 text-emerald-600" /> Optional Item Details
        </h3>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Item Category (Optional Hint)</label>
          <input
            type="text"
            value={categoryHint}
            onChange={(e) => setCategoryHint(e.target.value)}
            placeholder="e.g. Glass Jar, Smartphone E-Waste, Plastic Container"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Item Condition & Material Notes</label>
          <textarea
            rows={3}
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="e.g. Clean transparent glass jar with lid intact..."
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Submit Button */}
      <button
        onClick={handleAnalyze}
        disabled={analyzing}
        className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-base rounded-2xl shadow-xl shadow-emerald-600/30 transition flex items-center justify-center gap-2"
      >
        {analyzing ? (
          <>Predicting Eco-Points & Recycling Value...</>
        ) : (
          <><Sparkles className="w-5 h-5" /> Analyze Product & Predict Eco-Points</>
        )}
      </button>
    </div>
  );
};
