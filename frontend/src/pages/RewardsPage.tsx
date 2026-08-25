import React, { useEffect, useState } from 'react';
import { Gift, Leaf, History, Sparkles, CheckCircle2, AlertCircle, ArrowUpRight } from 'lucide-react';
import { EcoPointsBalance, EcoTransaction, Reward } from '../types';
import { EcoRewardService } from '../services/api';

export const RewardsPage: React.FC = () => {
  const [balance, setBalance] = useState<EcoPointsBalance>({ total_points: 0, earned_points: 0, redeemed_points: 0 });
  const [transactions, setTransactions] = useState<EcoTransaction[]>([]);
  const [catalog, setCatalog] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [bal, txs, cat] = await Promise.all([
        EcoRewardService.getBalance(),
        EcoRewardService.getTransactions(),
        EcoRewardService.getCatalog()
      ]);
      setBalance(bal);
      setTransactions(txs);
      setCatalog(cat);
    } catch (err) {
      console.error("Failed to load rewards data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRedeem = async (reward: Reward) => {
    if (balance.total_points < reward.points_required) {
      setError(`Insufficient Eco-Points. You need ${reward.points_required} points for ${reward.name}.`);
      return;
    }

    setRedeemingId(reward.id);
    setError('');
    setMessage('');

    try {
      const res = await EcoRewardService.redeem(reward.id);
      setMessage(res.message);
      await loadData();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Redemption failed.');
    } finally {
      setRedeemingId(null);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Eco-Points & Sustainability Rewards</h1>
        <p className="text-xs text-slate-500">Earn Eco-Points for every verified item recycling handover & redeem environmental rewards</p>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-2xl flex items-center gap-2 border border-emerald-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-xs rounded-2xl flex items-center gap-2 border border-red-200">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Points Balance Banner */}
      <div className="bg-gradient-to-r from-emerald-900 to-teal-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-300 bg-emerald-800/60 px-3 py-1 rounded-full mb-2">
            <Leaf className="w-3.5 h-3.5" /> Immutable Reward Ledger
          </span>
          <h2 className="text-4xl font-black tracking-tight">{balance.total_points} <span className="text-xl font-bold text-emerald-300">Eco-Points</span></h2>
          <p className="text-xs text-slate-300 mt-1">Available balance for instant voucher redemptions</p>
        </div>

        <div className="flex items-center gap-6 border-t md:border-t-0 md:border-l border-emerald-800/80 pt-4 md:pt-0 md:pl-6 text-xs text-slate-300">
          <div>
            <span className="block font-bold text-slate-400">Total Lifetime Earned</span>
            <span className="text-lg font-extrabold text-white">{balance.earned_points} pts</span>
          </div>
          <div>
            <span className="block font-bold text-slate-400">Total Redeemed</span>
            <span className="text-lg font-extrabold text-emerald-300">{balance.redeemed_points} pts</span>
          </div>
        </div>
      </div>

      {/* Rewards Catalog */}
      <div className="space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <Gift className="w-5 h-5 text-emerald-600" /> Available Rewards Catalog
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {catalog.map((reward) => {
            const canAfford = balance.total_points >= reward.points_required;

            return (
              <div key={reward.id} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition">
                <div>
                  {reward.image_url ? (
                    <img src={reward.image_url} alt={reward.name} className="w-full h-32 object-cover rounded-2xl mb-3" />
                  ) : (
                    <div className="w-full h-32 rounded-2xl bg-emerald-100 flex items-center justify-center text-3xl mb-3">
                      🎁
                    </div>
                  )}
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      {reward.points_required} pts
                    </span>
                  </div>
                  <h3 className="font-extrabold text-sm text-slate-900 mt-1">{reward.name}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">{reward.description}</p>
                </div>

                <button
                  onClick={() => handleRedeem(reward)}
                  disabled={!canAfford || redeemingId === reward.id}
                  className={`mt-4 w-full py-2.5 rounded-xl font-bold text-xs shadow transition flex items-center justify-center gap-1 ${
                    canAfford
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {redeemingId === reward.id ? 'Redeeming...' : canAfford ? 'Redeem Voucher' : `Needs ${reward.points_required} pts`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Transaction History Table */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <History className="w-5 h-5 text-emerald-600" /> Immutable Transaction History
        </h2>

        {transactions.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">No transactions recorded yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {transactions.map((tx) => (
              <div key={tx.id} className="py-3 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-xs text-slate-800">{tx.reason}</h4>
                  <p className="text-[10px] text-slate-400">{new Date(tx.created_at).toLocaleString()}</p>
                </div>
                <span className={`font-extrabold text-sm ${tx.points > 0 ? 'text-emerald-600' : 'text-slate-900'}`}>
                  {tx.points > 0 ? `+${tx.points}` : tx.points} pts
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
