import { useEffect, useState } from 'react';
import { MapPin, RefreshCw, Trophy, Users, X } from 'lucide-react';
import { fetchLeaderboard } from '../services/api';

export default function LeaderboardModal({
  isOpen,
  onClose,
  currentPlayerName,
  currentDistrict,
}) {
  const [activeTab, setActiveTab] = useState('players');
  const [data, setData] = useState({ topPlayers: [], topDistricts: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchLeaderboard();
      setData({
        topPlayers: res.topPlayers || [],
        topDistricts: res.topDistricts || [],
      });
    } catch {
      setError('সার্ভারের সাথে কানেক্ট করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করো।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) loadData();
  }, [isOpen]);

  if (!isOpen) return null;

  const getRankBadge = (idx) => {
    if (idx === 0) return '🥇';
    if (idx === 1) return '🥈';
    if (idx === 2) return '🥉';
    return `#${idx + 1}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3">
      <div className="w-full max-w-lg bg-white border-2 border-slate-900 rounded-3xl overflow-hidden arcade-card flex flex-col max-h-[88vh]">
        {/* হেডার */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#046c4e] text-white border-b-2 border-slate-900 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/15">
              <Trophy className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold leading-tight">লিডারবোর্ড</h2>
              <p className="text-xs text-emerald-100">সেরা পথচারী ও ৬৪ জেলার র‍্যাংকিং</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              title="রিফ্রেশ করো"
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              title="বন্ধ করো"
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ট্যাব */}
        <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 border-b border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('players')}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition cursor-pointer ${
              activeTab === 'players'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4" />
            সেরা ২০ পথচারী
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('districts')}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition cursor-pointer ${
              activeTab === 'districts'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
            }`}
          >
            <MapPin className="w-4 h-4" />
            ৬৪ জেলার যুদ্ধ
          </button>
        </div>

        {/* লিস্ট */}
        <div className="p-4 overflow-y-auto flex-1 space-y-2 bg-white">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500 animate-pulse">
              লিডারবোর্ড লোড হচ্ছে...
            </div>
          ) : error ? (
            <div className="py-8 px-4 rounded-2xl bg-rose-50 border border-rose-200 text-center text-xs text-rose-700 font-medium">
              {error}
            </div>
          ) : activeTab === 'players' ? (
            data.topPlayers.length === 0 ? (
              <div className="py-12 text-center space-y-1">
                <p className="text-sm font-bold text-slate-800">এখনো কোনো স্কোর নেই!</p>
                <p className="text-xs text-slate-500">রাস্তায় নেমে তুমিই প্রথম রেকর্ড গড়ো।</p>
              </div>
            ) : (
              data.topPlayers.map((p, idx) => {
                const isMe =
                  currentPlayerName &&
                  p.playerName.toLowerCase() === currentPlayerName.trim().toLowerCase() &&
                  p.district === currentDistrict;

                return (
                  <div
                    key={p._id || idx}
                    className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl border ${
                      isMe
                        ? 'bg-amber-50 border-amber-400'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 text-center font-extrabold text-sm text-slate-700 shrink-0">
                        {getRankBadge(idx)}
                      </span>
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-slate-900 truncate">
                          {p.playerName}
                          <span className="ml-1.5 text-xs font-medium text-emerald-700">
                            ({p.district})
                          </span>
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          লেন: {p.lanesCrossed} • থামিয়েছে: {p.killedBy}
                        </p>
                      </div>
                    </div>

                    <span className="text-lg font-extrabold text-slate-900 shrink-0">
                      {p.score}
                    </span>
                  </div>
                );
              })
            )
          ) : data.topDistricts.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">
              এখনো কোনো জেলার স্কোর জমা হয়নি।
            </p>
          ) : (
            data.topDistricts.map((d, idx) => {
              const isMyDistrict = currentDistrict && d.district === currentDistrict;
              return (
                <div
                  key={d.district}
                  className={`flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl border ${
                    isMyDistrict
                      ? 'bg-emerald-50 border-emerald-400'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 text-center font-extrabold text-sm text-slate-700 shrink-0">
                      {getRankBadge(idx)}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-slate-900 truncate">{d.district}</p>
                      <p className="text-[11px] text-slate-500">
                        মোট খেলা: {d.playersCount} • সেরা স্কোর: {d.bestScore}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-lg font-extrabold text-emerald-700 leading-none">
                      {d.totalScore}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">মোট পয়েন্ট</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}