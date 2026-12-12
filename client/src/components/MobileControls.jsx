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
    <div className="fixed bottom-4 left-4 right-4 z-20 pointer-events-none flex items-end justify-between gap-3 select-none">
      {/* বাম কোণায় ট্রান্সলুসেন্ট D-Pad */}
      <div className="pointer-events-auto grid grid-cols-3 gap-1.5 w-36 sm:w-40 bg-slate-950/55 backdrop-blur-md p-2 rounded-2xl border border-white/15">
        <div />
        <button
          type="button"
          onPointerDown={handlePress(() => onMove(0, 1))}
          aria-label="সামনে যাও"
          className="h-11 rounded-xl bg-white/15 hover:bg-white/25 active:bg-amber-400 active:text-slate-950 text-white border border-white/20 flex items-center justify-center transition cursor-pointer"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div />

        <button
          type="button"
          onPointerDown={handlePress(() => onMove(-1, 0))}
          aria-label="বামে যাও"
          className="h-11 rounded-xl bg-white/15 hover:bg-white/25 active:bg-amber-400 active:text-slate-950 text-white border border-white/20 flex items-center justify-center transition cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onPointerDown={handlePress(() => onMove(0, -1))}
          aria-label="পেছনে যাও"
          className="h-11 rounded-xl bg-white/15 hover:bg-white/25 active:bg-amber-400 active:text-slate-950 text-white border border-white/20 flex items-center justify-center transition cursor-pointer"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
        <button
          type="button"
          onPointerDown={handlePress(() => onMove(1, 0))}
          aria-label="ডানে যাও"
          className="h-11 rounded-xl bg-white/15 hover:bg-white/25 active:bg-amber-400 active:text-slate-950 text-white border border-white/20 flex items-center justify-center transition cursor-pointer"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      {/* মাঝে ডেস্কটপ কিবোর্ড হিন্ট */}
      <div className="hidden lg:block bg-slate-950/75 backdrop-blur-md border border-white/15 rounded-full px-4 py-1.5 text-xs text-slate-200">
        <strong className="text-amber-300">WASD / Arrow</strong> হাঁটো •{' '}
        <strong className="text-amber-300">Space</strong> হাত দেখাও!
      </div>

      {/* ডান কোণায় ফ্লোটিং "হাত দেখাও!" সুপারপাওয়ার বাটন */}
      <button
        type="button"
        onPointerDown={handlePress(onHandRaise)}
        disabled={!isReady}
        className={`pointer-events-auto relative w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-slate-950 font-extrabold flex flex-col items-center justify-center gap-0.5 shadow-2xl transition overflow-hidden ${
          isActive
            ? 'bg-emerald-500 text-white scale-95'
            : isReady
              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 active:scale-95 cursor-pointer'
              : 'bg-slate-900/85 text-slate-300 cursor-not-allowed'
        }`}
      >
        {!isReady && !isActive && (
          <div
            className="absolute bottom-0 left-0 right-0 bg-amber-400/25 transition-all duration-100"
            style={{ height: `${chargePercent}%` }}
          />
        )}
        <Hand className="w-7 h-7 relative z-10" />
        <span className="text-sm sm:text-base leading-tight relative z-10">
          {isActive ? 'থামছে!' : isReady ? 'হাত দেখাও!' : `${chargePercent}%`}
        </span>
        <span className="text-[10px] opacity-80 relative z-10">[Space]</span>
      </button>
    </div>
  );
}