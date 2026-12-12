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
      <div className="rounded-2xl bg-white border-2 border-slate-900 px-3.5 py-2.5 shadow-[0_4px_0_#0f172a]">
        {/* টপ রো */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
          <div className="min-w-0">
            <p className="text-xs text-slate-600 truncate">
              পথচারী: <strong className="text-slate-900">{playerName}</strong> ({district})
            </p>
            <p className="text-[11px] text-slate-500">
              লেন: <strong className="text-slate-800">{hud?.lanesCrossed || 0}</strong> • সেরা:{' '}
              <strong className="text-emerald-700">
                {Math.max(bestScore || 0, hud?.score || 0)}
              </strong>
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenLeaderboard}
              title="লিডারবোর্ড"
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-amber-600 border border-slate-300 transition cursor-pointer"
            >
              <Trophy className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? 'সাউন্ড চালু করো' : 'সাউন্ড মিউট করো'}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 transition cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onGoHome}
              title="হোমে ফিরে যাও"
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 transition cursor-pointer"
            >
              <Home className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* বটম রো */}
        <div className="flex items-center justify-between gap-3 pt-2">
          <div className="flex items-baseline gap-2">
            <span className="text-xs font-semibold text-slate-500">স্কোর</span>
            <span className="text-2xl font-extrabold text-slate-900 leading-none">
              {hud?.score || 0}
            </span>
          </div>

          <div className="flex-1 max-w-[230px]">
            <div className="flex justify-between text-[11px] mb-1">
              <span className="font-bold text-slate-700">
                {hud?.handActive
                  ? '✋ হাত তোলা আছে!'
                  : hud?.canRaiseHand
                    ? '✋ হাত রেডি [Space]'
                    : 'হাত রিচার্জ হচ্ছে...'}
              </span>
              <span className="text-emerald-700 font-bold">
                {hud?.handActive ? 'ON' : `${chargePercent}%`}
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
              <div
                className={`h-full transition-all duration-100 ${
                  hud?.handActive
                    ? 'bg-emerald-500'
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
        </div>
      </div>
    </div>
  );
}