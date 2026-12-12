import { Hand, MapPin, Play, ShieldAlert, Trophy, User } from 'lucide-react';
import { DISTRICTS } from '../data/dhakaData';

export default function StartScreen({
  playerName,
  setPlayerName,
  district,
  setDistrict,
  bestScore,
  onStartGame,
  onOpenLeaderboard,
  statsSlot,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onStartGame();
  };

  return (
    <div className="w-full max-w-lg mx-auto px-3 py-4">
      <div className="bg-white rounded-3xl border-2 border-slate-900 overflow-hidden arcade-card">
        {/* বাংলাদেশের আসল সবুজ হাইওয়ে রোড-সাইন হেডার */}
        <div className="bg-[#046c4e] text-white px-5 pt-6 pb-5 text-center border-b-2 border-slate-900 relative">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/30 text-xs font-semibold tracking-wide mb-2.5">
            <span>🚦 ঢাকা সিটি রোড ক্রসিং গেম</span>
          </div>

          <h1 className="font-rickshaw text-5xl sm:text-6xl text-white drop-shadow-[0_3px_0_rgba(15,23,42,0.75)] leading-tight">
            ব্রেক লাগা!
          </h1>
          <p className="text-emerald-50 text-sm sm:text-base mt-1.5 font-medium">
            হাত দেখাও, বাস-লেগুনা-উল্টো বাইক বাঁচিয়ে রাস্তা পার হও
          </p>
        </div>

        <div className="h-2 dhaka-curb-stripe border-b border-slate-900" />

        <div className="p-5 space-y-4">
          {/* লাইভ স্ট্যাটস */}
          {statsSlot}

          {/* খেলার নিয়ম — ক্লিন লাইট কার্ড */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 flex items-start gap-2.5">
              <div className="p-1.5 rounded-lg bg-emerald-600 text-white shrink-0">
                <Hand className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-emerald-950">হাত দেখানো (Space)</p>
                <p className="text-slate-600 mt-0.5 leading-relaxed">
                  রিকশা, সিএনজি আর কার ব্রেক কষে দাঁড়াবে (+৫ বোনাস)।
                </p>
              </div>
            </div>

            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3 flex items-start gap-2.5">
              <div className="p-1.5 rounded-lg bg-rose-600 text-white shrink-0">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-rose-950">এরা থামবে না!</p>
                <p className="text-slate-600 mt-0.5 leading-relaxed">
                  বাস, লেগুনা, উল্টো বাইক আর খোলা ম্যানহোল — হাত দেখালেও পাত্তা দেবে না।
                </p>
              </div>
            </div>
          </div>

          {/* নাম ও জেলা ফর্ম */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
                  <User className="w-3.5 h-3.5 text-emerald-700" />
                  তোমার নাম
                </label>
                <input
                  type="text"
                  maxLength={20}
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="যেমন: সাবিত"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-300 focus:border-slate-900 focus:bg-white focus:outline-none text-slate-900 text-sm font-medium transition"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                  তোমার জেলা (৬৪ জেলা)
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-300 focus:border-slate-900 focus:bg-white focus:outline-none text-slate-900 text-sm font-medium transition"
                >
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-lg border-2 border-slate-900 arcade-btn flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Play className="w-5 h-5 fill-slate-950" />
              রাস্তায় নামো!
            </button>
          </form>

          {/* ফুটার */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-200 text-xs">
            <span className="text-slate-600 font-medium">
              তোমার সেরা স্কোর:{' '}
              <strong className="text-slate-950 text-sm">{bestScore || 0}</strong>
            </span>

            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold border border-slate-300 transition cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-amber-600" />
              লিডারবোর্ড
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}