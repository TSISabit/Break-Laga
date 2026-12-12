import { CloudRain, Home, Sun, Sunset, Trophy, Volume2, VolumeX } from 'lucide-react';

export default function GameHUD({
  hud,
  bestScore,
  muted,
  theme,
  onCycleTheme,
  onToggleMute,
  onOpenLeaderboard,
  onGoHome,
}) {
  const ThemeIcon = theme === 'rain' ? CloudRain : theme === 'evening' ? Sunset : Sun;

  return (
    <div className="fixed top-4 left-4 right-4 z-20 pointer-events-none flex items-start justify-between">
      {/* বাম কোণায় একদম ছোট্ট স্কোর ও বেস্ট ব্যাজ */}
      <div className="pointer-events-auto flex items-baseline gap-3">
        <span className="text-5xl sm:text-6xl font-extrabold text-white drop-shadow-[0_4px_0_rgba(15,23,42,0.95)] leading-none tabular-nums">
          {hud?.score || 0}
        </span>
        <div className="bg-slate-950/65 backdrop-blur-md text-white/90 text-xs font-bold px-2.5 py-1 rounded-full border border-white/15">
          সেরা {Math.max(bestScore || 0, hud?.score || 0)}
        </div>
      </div>

      {/* ডান কোণায় পরিষ্কার ছোট্ট আইকন বাটন */}
      <div className="pointer-events-auto flex items-center gap-1.5">
        <button
          type="button"
          onClick={onCycleTheme}
          title="সময়/আবহাওয়া বদলাও"
          className="p-2.5 rounded-full bg-slate-950/65 hover:bg-slate-950/90 backdrop-blur-md text-amber-300 border border-white/15 transition cursor-pointer"
        >
          <ThemeIcon className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onOpenLeaderboard}
          title="লিডারবোর্ড"
          className="p-2.5 rounded-full bg-slate-950/65 hover:bg-slate-950/90 backdrop-blur-md text-amber-400 border border-white/15 transition cursor-pointer"
        >
          <Trophy className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          title={muted ? 'সাউন্ড চালু করো' : 'সাউন্ড মিউট করো'}
          className="p-2.5 rounded-full bg-slate-950/65 hover:bg-slate-950/90 backdrop-blur-md text-white border border-white/15 transition cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={onGoHome}
          title="মেনু"
          className="p-2.5 rounded-full bg-slate-950/65 hover:bg-slate-950/90 backdrop-blur-md text-white border border-white/15 transition cursor-pointer"
        >
          <Home className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}