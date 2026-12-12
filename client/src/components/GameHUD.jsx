import { Home, Trophy, Volume2, VolumeX } from 'lucide-react';

export default function GameHUD({
  hud,
  playerName,
  district,
  bestScore,
  muted,
  onToggleMute,
  onOpenLeaderboard,
  onGoHome,
}) {
  const chargePercent = Math.round((hud?.cooldownRatio ?? 1) * 100);

  return (
    <div className="fixed top-3 left-3 right-3 z-20 pointer-events-none flex items-start justify-between gap-2">
      {/* বাম পাশে স্কোর ও প্লেয়ার পিল */}
      <div className="pointer-events-auto bg-slate-950/85 backdrop-blur-md text-white border-2 border-white/20 rounded-2xl px-3.5 py-2 shadow-xl flex items-center gap-3.5">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-emerald-300 font-bold leading-none">
            স্কোর
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-400 leading-tight">
            {hud?.score || 0}
          </p>
        </div>

        <div className="h-8 w-px bg-white/15" />

        <div className="text-xs leading-snug">
          <p className="font-bold text-white truncate max-w-[130px] sm:max-w-[180px]">
            {playerName} <span className="text-emerald-300 font-normal">({district})</span>
          </p>
          <p className="text-[11px] text-slate-300">
            লেন: <strong className="text-white">{hud?.lanesCrossed || 0}</strong> • সেরা:{' '}
            <strong className="text-amber-300">
              {Math.max(bestScore || 0, hud?.score || 0)}
            </strong>
          </p>
        </div>
      </div>

      {/* মাঝখানে (ডেস্কটপে) হাত দেখানোর চার্জ বার */}
      <div className="hidden md:flex pointer-events-auto items-center gap-2.5 bg-slate-950/85 backdrop-blur-md border-2 border-white/20 rounded-2xl px-3.5 py-2 shadow-xl">
        <span className="text-xs font-bold text-white whitespace-nowrap">
          {hud?.handActive
            ? '✋ হাত তোলা আছে!'
            : hud?.canRaiseHand
              ? '✋ হাত রেডি [Space]'
              : `রিচার্জ ${chargePercent}%`}
        </span>
        <div className="w-28 h-2.5 bg-slate-800 rounded-full overflow-hidden border border-white/15">
          <div
            className={`h-full transition-all duration-100 ${
              hud?.handActive
                ? 'bg-emerald-400'
                : hud?.canRaiseHand
                  ? 'bg-amber-400'
                  : 'bg-slate-400'
            }`}
            style={{
              width: hud?.handActive
                ? `${Math.round((hud?.handActiveRatio ?? 1) * 100)}%`
                : `${chargePercent}%`,
            }}
          />
        </div>
      </div>

      {/* ডান পাশে অ্যাকশন বাটন */}
      <div className="pointer-events-auto flex items-center gap-1.5">
        <button
          type="button"
          onClick={onOpenLeaderboard}
          title="লিডারবোর্ড"
          className="p-2.5 rounded-xl bg-slate-950/85 hover:bg-slate-900 backdrop-blur-md text-amber-400 border-2 border-white/20 shadow-lg transition cursor-pointer"
        >
          <Trophy className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          title={muted ? 'সাউন্ড চালু করো' : 'সাউন্ড মিউট করো'}
          className="p-2.5 rounded-xl bg-slate-950/85 hover:bg-slate-900 backdrop-blur-md text-white border-2 border-white/20 shadow-lg transition cursor-pointer"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-rose-400" />
          ) : (
            <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
          )}
        </button>
        <button
          type="button"
          onClick={onGoHome}
          title="মেনু"
          className="p-2.5 rounded-xl bg-slate-950/85 hover:bg-slate-900 backdrop-blur-md text-white border-2 border-white/20 shadow-lg transition cursor-pointer"
        >
          <Home className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </div>
    </div>
  );
}