import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Hand } from 'lucide-react';

export default function MobileControls({ onMove, onHandRaise, hud }) {
  const handlePress = (fn) => (e) => {
    e.preventDefault();
    fn();
  };

  const isReady = hud?.canRaiseHand;
  const isActive = hud?.handActive;
  const chargePercent = Math.round((hud?.cooldownRatio ?? 1) * 100);

  return (
    <div className="w-full max-w-[480px] mx-auto mt-3 select-none">
      <div className="flex items-center justify-between gap-3 bg-white border-2 border-slate-900 rounded-2xl p-3 shadow-[0_4px_0_#0f172a]">
        {/* D-Pad */}
        <div className="grid grid-cols-3 gap-1.5 w-40">
          <div />
          <button
            type="button"
            onPointerDown={handlePress(() => onMove(0, 1))}
            aria-label="সামনে যাও"
            className="h-12 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-amber-400 text-slate-900 border-2 border-slate-900 flex items-center justify-center transition"
          >
            <ArrowUp className="w-6 h-6" />
          </button>
          <div />

          <button
            type="button"
            onPointerDown={handlePress(() => onMove(-1, 0))}
            aria-label="বামে যাও"
            className="h-12 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-amber-400 text-slate-900 border-2 border-slate-900 flex items-center justify-center transition"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <button
            type="button"
            onPointerDown={handlePress(() => onMove(0, -1))}
            aria-label="পেছনে যাও"
            className="h-12 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-amber-400 text-slate-900 border-2 border-slate-900 flex items-center justify-center transition"
          >
            <ArrowDown className="w-6 h-6" />
          </button>
          <button
            type="button"
            onPointerDown={handlePress(() => onMove(1, 0))}
            aria-label="ডানে যাও"
            className="h-12 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-amber-400 text-slate-900 border-2 border-slate-900 flex items-center justify-center transition"
          >
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>

        {/* হাত দেখাও বাটন */}
        <div className="flex-1 flex flex-col items-center">
          <button
            type="button"
            onPointerDown={handlePress(onHandRaise)}
            disabled={!isReady}
            className={`relative w-full h-24 rounded-2xl border-2 border-slate-900 font-extrabold flex flex-col items-center justify-center gap-1 transition overflow-hidden ${
              isActive
                ? 'bg-emerald-500 text-white'
                : isReady
                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 arcade-btn cursor-pointer'
                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            {!isReady && !isActive && (
              <div
                className="absolute bottom-0 left-0 h-2 bg-amber-400 transition-all duration-100"
                style={{ width: `${chargePercent}%` }}
              />
            )}

            <Hand className="w-7 h-7" />
            <span className="text-lg leading-none">
              {isActive ? 'গাড়ি থামছে!' : isReady ? 'হাত দেখাও!' : `চার্জ ${chargePercent}%`}
            </span>
            <span className="text-[11px] font-medium opacity-80">
              {isReady ? '[Space] বা ট্যাপ করো' : 'বাস-লেগুনা থামবে না!'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}