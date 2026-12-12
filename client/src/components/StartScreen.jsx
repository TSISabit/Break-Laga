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
    <div className="fixed inset-0 z-20 flex flex-col items-center justify-center p-3 sm:p-5 bg-slate-950/38 overflow-y-auto">
      <div className="w-full max-w-md my-auto space-y-3">
        {/* ঢাকাইয়া রাস্তার ওপর ভাসমান বোল্ড টাইটেল */}
        <div className="text-center">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#046c4e] text-white border-2 border-white/80 text-xs font-bold shadow-lg mb-2">
            🚦 ঢাকার রাস্তা পারাপার — নো ব্রেক, নো রুলস!
          </span>
          <h1 className="font-rickshaw text-6xl sm:text-7xl text-amber-300 drop-shadow-[0_6px_0_rgba(15,23,42,0.95)] leading-none">
            ব্রেক লাগা!
          </h1>
          <p className="text-white text-sm sm:text-base font-bold mt-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
            হাত দেখালে রিকশা-কার থামে — বাস, লেগুনা আর উল্টো বাইক পাত্তা দেয় না!
          </p>
        </div>

        {/* কম্প্যাক্ট ট্রান্সলুসেন্ট ফ্লোটিং প্যানেল */}
        <div className="bg-slate-950/82 backdrop-blur-md border-2 border-white/20 rounded-3xl p-4 sm:p-5 shadow-2xl text-white space-y-3.5">
          {/* লাইভ স্ট্যাটস */}
          {statsSlot}

          {/* শর্ট রুলস ব্যাজ */}
          <div className="grid grid-cols-2 gap-2 text-[11px] sm:text-xs">
            <div className="bg-emerald-950/70 border border-emerald-500/35 rounded-xl p-2.5 flex items-start gap-2">
              <Hand className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <p className="text-emerald-100 leading-snug">
                <strong className="text-white">Space:</strong> রিকশা-সিএনজি-কার থামবে (+৫)
              </p>
            </div>
            <div className="bg-rose-950/70 border border-rose-500/35 rounded-xl p-2.5 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <p className="text-rose-100 leading-snug">
                <strong className="text-white">সাবধান:</strong> বাস, লেগুনা, উল্টো বাইক ও লাল-কাপড় ম্যানহোল!
              </p>
            </div>
          </div>

          {/* নাম ও ৬৪ জেলা ইনপুট */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="flex items-center gap-1 text-[11px] font-bold text-slate-300 mb-1">
                  <User className="w-3.5 h-3.5 text-amber-300" />
                  তোমার নাম
                </label>
                <input
                  type="text"
                  maxLength={20}
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="যেমন: সাবিত"
                  className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 focus:border-amber-400 focus:bg-white/15 focus:outline-none text-white placeholder:text-slate-400 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="flex items-center gap-1 text-[11px] font-bold text-slate-300 mb-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-300" />
                  জেলা (৬৪ জেলা)
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/25 focus:border-amber-400 focus:outline-none text-white text-sm font-semibold"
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
              className="w-full py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xl border-2 border-slate-950 arcade-btn flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Play className="w-5 h-5 fill-slate-950" />
              রাস্তায় নামো!
            </button>
          </form>

          {/* বটম রো */}
          <div className="flex items-center justify-between pt-2 border-t border-white/15 text-xs">
            <span className="text-slate-300">
              সেরা স্কোর: <strong className="text-amber-300 text-sm">{bestScore || 0}</strong>
            </span>

            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-amber-300 font-bold border border-white/15 transition cursor-pointer"
            >
              <Trophy className="w-4 h-4" />
              লিডারবোর্ড
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}