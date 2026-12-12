import { AlertTriangle, Hand, MapPin, Play, ShieldAlert, Trophy, User } from 'lucide-react';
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
    <div className="w-full max-w-lg mx-auto px-3 py-5">
      {/* রিকশা-আর্ট রঙিন ফ্রেম */}
      <div className="rickshaw-border p-1 rounded-3xl dhaka-signboard">
        <div className="bg-[#14171a] rounded-[22px] overflow-hidden">
          {/* উপরের হলুদ-কালো রোড ডিভাইডার স্ট্রাইপ */}
          <div className="h-3.5 dhaka-divider-stripe" />

          {/* ঢাকাইয়া সবুজ হাইওয়ে সাইনবোর্ড হেডার */}
          <div className="bg-emerald-900/90 border-b-4 border-yellow-400 px-5 py-6 text-center relative">
            <span className="inline-block px-3 py-0.5 rounded-full bg-yellow-400 text-black text-xs font-extrabold tracking-wide mb-2">
              ঢাকার রাস্তা পারাপার সিমুলেটর 🚦
            </span>
            <h1 className="font-rickshaw text-5xl sm:text-6xl text-yellow-300 drop-shadow-[0_4px_0_rgba(0,0,0,0.85)] tracking-wide">
              ব্রেক লাগা!
            </h1>
            <p className="text-emerald-100 text-sm sm:text-base mt-2 font-medium">
              হাত দেখাও, বাস-লেগুনা-উল্টো বাইক বাঁচিয়ে রাস্তা পার হও!
            </p>
          </div>

          <div className="p-5 space-y-5">
            {/* লাইভ দুর্ঘটনা টিকার স্লট (Commit #17 থেকে বসবে) */}
            {statsSlot}

            {/* খেলার নিয়ম (সুপার শর্ট ও ফানি কার্ড) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="bg-emerald-950/70 border border-emerald-700/70 rounded-xl p-3 flex items-start gap-2.5">
                <Hand className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-yellow-300">✋ হাত দেখানো (Space)</p>
                  <p className="text-zinc-300 mt-0.5">
                    রিকশা, সিএনজি আর প্রাইভেট কার ব্রেক কষে দাঁড়াবে (+৫ বোনাস)।
                  </p>
                </div>
              </div>

              <div className="bg-rose-950/60 border border-rose-700/70 rounded-xl p-3 flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-rose-300">⚠️ এরা পাত্তা দেবে না!</p>
                  <p className="text-zinc-300 mt-0.5">
                    লোকাল বাস, লেগুনা, উল্টো বাইক আর খোলা ম্যানহোল — হাত দেখালেও থামবে না!
                  </p>
                </div>
              </div>
            </div>

            {/* প্লেয়ারের নাম ও ৬৪ জেলা ফর্ম */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300 mb-1.5">
                    <User className="w-3.5 h-3.5 text-yellow-400" />
                    তোমার নাম (লিডারবোর্ডের জন্য)
                  </label>
                  <input
                    type="text"
                    maxLength={20}
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="যেমন: সাবিত মামা"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border-2 border-zinc-700 focus:border-yellow-400 focus:outline-none text-white text-sm"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300 mb-1.5">
                    <MapPin className="w-3.5 h-3.5 text-yellow-400" />
                    তোমার জেলা (৬৪ জেলা যুদ্ধ)
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border-2 border-zinc-700 focus:border-yellow-400 focus:outline-none text-white text-sm"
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
                className="w-full py-3.5 rounded-2xl bg-yellow-400 hover:bg-yellow-300 active:scale-[0.99] text-black font-extrabold text-xl border-b-4 border-amber-700 flex items-center justify-center gap-2 transition cursor-pointer shadow-[0_0_25px_rgba(250,204,21,0.3)]"
              >
                <Play className="w-6 h-6 fill-black" />
                রাস্তায় নামো!
              </button>
            </form>

            {/* ফুটার: বেস্ট স্কোর + লিডারবোর্ড বাটন */}
            <div className="flex items-center justify-between pt-2 border-t border-zinc-800 text-xs">
              <div className="flex items-center gap-1.5 text-zinc-400">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>
                  তোমার সর্বোচ্চ স্কোর:{' '}
                  <strong className="text-yellow-400 text-sm">{bestScore || 0}</strong>
                </span>
              </div>

              <button
                type="button"
                onClick={onOpenLeaderboard}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-yellow-300 font-bold border border-zinc-700 transition cursor-pointer"
              >
                <Trophy className="w-4 h-4" />
                লিডারবোর্ড
              </button>
            </div>
          </div>

          <div className="h-3 dhaka-divider-stripe" />
        </div>
      </div>
    </div>
  );
}