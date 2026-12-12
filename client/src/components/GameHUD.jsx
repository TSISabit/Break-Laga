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
    <div className="w-full max-w-[480px] mx-auto mb-2.5">
      <div className="rounded-2xl bg-emerald-950/95 border-2 border-emerald-400/80 px-3 py-2.5 shadow-lg">
        {/* টপ রো: প্লেয়ার + বাটন */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-emerald-800/80">
          <div className="min-w-0">
            <p className="text-xs text-emerald-300 truncate">
              পথচারী: <span className="font-bold text-white">{playerName}</span> ({district})
            </p>
            <p className="text-[11px] text-yellow-300/90">
              পার হওয়া লেন: <span className="font-bold">{hud?.lanesCrossed || 0}</span> • বেস্ট:{' '}
              <span className="font-bold">{Math.max(bestScore || 0, hud?.score || 0)}</span>
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenLeaderboard}
              title="লিডারবোর্ড"
              className="p-2 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-yellow-300 border border-emerald-700 transition cursor-pointer"
            >
              <Trophy className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? 'সাউন্ড চালু করো' : 'সাউন্ড মিউট করো'}
              className="p-2 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white border border-emerald-700 transition cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onGoHome}
              title="হোমে ফিরে যাও"
              className="p-2 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white border border-emerald-700 transition cursor-pointer"
            >
              <Home className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* বটম রো: বড় স্কোর + হাত দেখানোর পাওয়ার বার */}
        <div className="flex items-center justify-between gap-3 pt-2">
          <div className="flex items-baseline gap-2">
            <span className="text-xs uppercase tracking-wide text-emerald-300">স্কোর</span>
            <span className="text-2xl font-extrabold text-yellow-400 leading-none">
              {hud?.score || 0}
            </span>
          </div>

          <div className="flex-1 max-w-[230px]">
            <div className="flex justify-between text-[11px] mb-1">
              <span className="font-semibold text-emerald-100">
                {hud?.handActive
                  ? '✋ হাত তোলা আছে!'
                  : hud?.canRaiseHand
                    ? '✋ হাত রেডি [Space]'
                    : 'হাত রিচার্জ হচ্ছে...'}
              </span>
              <span className="text-yellow-300 font-bold">
                {hud?.handActive ? 'ACTIVE' : `${chargePercent}%`}
              </span>
            </div>
            <div className="w-full h-2.5 bg-zinc-900 rounded-full overflow-hidden border border-emerald-700">
              <div
                className={`h-full transition-all duration-100 ${
                  hud?.handActive
                    ? 'bg-emerald-400'
                    : hud?.canRaiseHand
                      ? 'bg-yellow-400'
                      : 'bg-amber-600'
                }`}
                style={{
                  width: hud?.handActive
                    ? `${Math.round((hud?.handActiveRatio ?? 1) * 100)}%`
                    : `${chargePercent}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}