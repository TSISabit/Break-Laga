import { CloudRain, Play, Sun, Sunset, Trophy, Volume2, VolumeX } from 'lucide-react';
import { DISTRICTS } from '../data/dhakaData';
import { soundEngine } from '../utils/soundEngine';

const AVATARS = [
  { id: 'rickshaw', label: 'ব্যাটারি রিকশা', emoji: '🛺' },
  { id: 'pedestrian', label: 'পায়ে হেঁটে', emoji: '🏃' },
];

const THEMES = [
  { id: 'day', label: 'দিন', Icon: Sun },
  { id: 'evening', label: 'বিকাল', Icon: Sunset },
  { id: 'rain', label: 'বৃষ্টি', Icon: CloudRain },
];

export default function StartScreen({
  playerName,
  setPlayerName,
  district,
  setDistrict,
  character,
  setCharacter,
  theme,
  setTheme,
  muted,
  onToggleMute,
  stats,
  onStartGame,
  onOpenLeaderboard,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onStartGame();
  };

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 sm:p-6">
      {/* টপ বার */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenLeaderboard}
          className="pointer-events-auto flex items-center gap-2 px-4 py-2 rounded-full bg-slate-950/75 hover:bg-slate-950/95 backdrop-blur-md text-white text-xs font-bold border border-white/20 shadow-lg transition cursor-pointer"
        >
          <Trophy className="w-4 h-4 text-amber-400" />
          <span>লিডারবোর্ড</span>
          {stats?.totalRuns > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-white/15 text-amber-300 text-[11px]">
              {stats.totalRuns}
            </span>
          )}
        </button>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <div className="flex items-center p-1 rounded-full bg-slate-950/75 backdrop-blur-md border border-white/20 shadow-lg">
            {THEMES.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  soundEngine.init();
                  soundEngine.playStep();
                  setTheme(id);
                }}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                  theme === id ? 'bg-amber-400 text-slate-950' : 'text-slate-200 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            className="p-2.5 rounded-full bg-slate-950/75 hover:bg-slate-950/95 backdrop-blur-md text-white border border-white/20 shadow-lg transition cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* উপরের দিকে টাইটেল — যাতে নিচের 3D রিকশা আর রাস্তা একদম পরিষ্কার দেখা যায় */}
      <div className="text-center select-none mt-2 mb-auto">
        <h1 className="font-rickshaw text-7xl sm:text-8xl text-amber-300 drop-shadow-[0_6px_0_rgba(15,23,42,0.95)] leading-none">
          ব্রেক লাগা!
        </h1>
        <p className="inline-block mt-2.5 px-4 py-1 rounded-full bg-slate-950/65 backdrop-blur-xs text-white text-xs sm:text-sm font-semibold border border-white/20">
          3D ঢাকার রাস্তা • বাস-লেগুনা-উল্টো বাইক বাঁচিয়ে সামনে আগাও!
        </p>
      </div>

      {/* নিচে স্লিক মিনিমাল প্লে ডক */}
      <div className="pointer-events-auto w-full max-w-xl mx-auto space-y-2.5">
        <div className="flex items-center justify-center gap-2">
          {AVATARS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                soundEngine.init();
                soundEngine.playStep();
                setCharacter(a.id);
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer ${
                character === a.id
                  ? 'bg-amber-400 text-slate-950 border-slate-950 shadow-lg scale-105'
                  : 'bg-slate-950/75 text-white border-white/20 hover:bg-slate-950/90 backdrop-blur-md'
              }`}
            >
              <span>{a.emoji}</span>
              <span>{a.label}</span>
            </button>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-slate-950/82 backdrop-blur-md border-2 border-white/25 rounded-2xl sm:rounded-full p-2 shadow-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
        >
          <input
            type="text"
            maxLength={20}
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="তোমার নাম..."
            className="flex-1 px-4 py-2.5 rounded-xl sm:rounded-full bg-white/10 focus:bg-white/15 border border-white/15 focus:border-amber-400 focus:outline-none text-white placeholder:text-slate-300 text-sm font-semibold"
          />

          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            aria-label="জেলা"
            className="sm:w-36 px-3.5 py-2.5 rounded-xl sm:rounded-full bg-slate-900 border border-white/15 focus:border-amber-400 focus:outline-none text-white text-sm font-semibold cursor-pointer"
          >
            {DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="px-7 py-2.5 rounded-xl sm:rounded-full bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-extrabold text-base flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 shadow-lg"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            রাস্তায় নামো!
          </button>
        </form>
      </div>
    </div>
  );
}