import { useEffect, useState } from 'react';
import { MapPin, RefreshCw, Trophy, Users, X } from 'lucide-react';
import { fetchLeaderboard } from '../services/api';

export default function LeaderboardModal({
  isOpen,
  onClose,
  currentPlayerName,
  currentDistrict,
}) {
  const [activeTab, setActiveTab] = useState('players'); // 'players' | 'districts'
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
      setError('সার্ভারের সাথে কানেক্ট করা যায়নি। ব্যাকএন্ড চালু আছে কি না চেক করো!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const getRankBadge = (idx) => {
    if (idx === 0) return '🥇';
    if (idx === 1) return '🥈';
    if (idx === 2) return '🥉';
    return `#${idx + 1}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3">
      <div className="w-full max-w-lg bg-[#16191d] border-2 border-yellow-400 rounded-3xl overflow-hidden dhaka-signboard flex flex-col max-h-[88vh]">
        <div className="h-2.5 dhaka-divider-stripe shrink-0" />

        {/* হেডার */}
        <div className="flex items-center justify-between px-5 py-4 bg-emerald-950/90 border-b border-emerald-800 shrink-0">
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-400" />
            <div>
              <h2 className="text-lg font-extrabold text-white leading-tight">
                ঢাকার রাস্তার ওস্তাদ তালিকা
              </h2>
              <p className="text-[11px] text-emerald-300">লাইভ গ্লোবাল ও ৬৪-জেলা র‍্যাংকিং</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              title="রিফ্রেশ করো"
              className="p-2 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-yellow-300 transition cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              title="বন্ধ করো"
              className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ট্যাব বাটন */}
        <div className="grid grid-cols-2 gap-2 p-3 bg-zinc-900/90 border-b border-zinc-800 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('players')}
            className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'players'
                ? 'bg-yellow-400 text-black'
                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            <Users className="w-4 h-4" />
            সেরা ২০ পথচারী
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('districts')}
            className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'districts'
                ? 'bg-yellow-400 text-black'
                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            <MapPin className="w-4 h-4" />
            ৬৪ জেলার যুদ্ধ
          </button>
        </div>

        {/* কন্টেন্ট */}
        <div className="p-4 overflow-y-auto flex-1 space-y-2">
          {loading ? (
            <div className="py-12 text-center text-sm text-zinc-400 animate-pulse">
              লিডারবোর্ড লোড হচ্ছে...
            </div>
          ) : error ? (
            <div className="py-8 px-4 rounded-xl bg-rose-950/50 border border-rose-700/60 text-center text-xs text-rose-200">
              {error}
            </div>
          ) : activeTab === 'players' ? (
            data.topPlayers.length === 0 ? (
              <p className="py-10 text-center text-sm text-zinc-400">
                এখনো কোনো স্কোর নেই — তুমিই প্রথম রেকর্ড গড়ো!
              </p>
            ) : (
              data.topPlayers.map((p, idx) => {
                const isMe =
                  currentPlayerName &&
                  p.playerName === currentPlayerName &&
                  p.district === currentDistrict;

                return (
                  <div
                    key={p._id || idx}
                    className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border ${
                      isMe
                        ? 'bg-yellow-400/15 border-yellow-400/70'
                        : 'bg-zinc-900/80 border-zinc-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 text-center font-extrabold text-sm text-yellow-300 shrink-0">
                        {getRankBadge(idx)}
                      </span>
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-white truncate">
                          {p.playerName}
                          <span className="ml-1.5 text-[11px] font-normal text-emerald-300">
                            ({p.district})
                          </span>
                        </p>
                        <p className="text-[11px] text-zinc-400 truncate">
                          লেন: {p.lanesCrossed} • খুনী: {p.killedBy}
                        </p>
                      </div>
                    </div>

                    <span className="text-lg font-extrabold text-yellow-400 shrink-0">
                      {p.score}
                    </span>
                  </div>
                );
              })
            )
          ) : data.topDistricts.length === 0 ? (
            <p className="py-10 text-center text-sm text-zinc-400">
              এখনো কোনো জেলার ডেটা নেই!
            </p>
          ) : (
            data.topDistricts.map((d, idx) => {
              const isMyDistrict = currentDistrict && d.district === currentDistrict;
              return (
                <div
                  key={d.district}
                  className={`flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl border ${
                    isMyDistrict
                      ? 'bg-emerald-500/15 border-emerald-400/70'
                      : 'bg-zinc-900/80 border-zinc-800'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 text-center font-extrabold text-sm text-yellow-300 shrink-0">
                      {getRankBadge(idx)}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-white truncate">{d.district}</p>
                      <p className="text-[11px] text-zinc-400">
                        মোট রান: {d.playersCount} • সর্বোচ্চ স্কোর: {d.bestScore}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-lg font-extrabold text-emerald-400 leading-none">
                      {d.totalScore}
                    </p>
                    <p className="text-[10px] text-zinc-400">মোট পয়েন্ট</p>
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