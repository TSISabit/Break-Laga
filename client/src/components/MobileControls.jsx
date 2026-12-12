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
    <div className="fixed bottom-5 left-5 right-5 z-20 pointer-events-none flex items-end justify-between select-none">
      {/* D-Pad শুধু মোবাইল/ট্যাবলেটে (md:hidden) — ডেস্কটপ একদম ফাঁকা ও পরিষ্কার! */}
      <div className="md:hidden pointer-events-auto grid grid-cols-3 gap-1.5 w-36 bg-slate-950/50 backdrop-blur-md p-2 rounded-2xl border border-white/15">
        <div />
        <button
          type="button"
          onPointerDown={handlePress(() => onMove(0, 1))}
          aria-label="সামনে"
          className="h-11 rounded-xl bg-white/15 active:bg-amber-400 active:text-slate-950 text-white flex items-center justify-center"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div />
        <button
          type="button"
          onPointerDown={handlePress(() => onMove(-1, 0))}
          aria-label="বামে"
          className="h-11 rounded-xl bg-white/15 active:bg-amber-400 active:text-slate-950 text-white flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onPointerDown={handlePress(() => onMove(0, -1))}
          aria-label="পেছনে"
          className="h-11 rounded-xl bg-white/15 active:bg-amber-400 active:text-slate-950 text-white flex items-center justify-center"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
        <button
          type="button"
          onPointerDown={handlePress(() => onMove(1, 0))}
          aria-label="ডানে"
          className="h-11 rounded-xl bg-white/15 active:bg-amber-400 active:text-slate-950 text-white flex items-center justify-center"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      {/* ডেস্কটপে বাম কোণায় একদম মিনিমাল কন্ট্রোল ট্যাগ */}
      <div className="hidden md:flex items-center gap-2 bg-slate-950/60 backdrop-blur-md text-white/80 text-xs px-3.5 py-2 rounded-full border border-white/15">
        <kbd className="px-1.5 py-0.5 rounded bg-white/15 text-amber-300 font-bold">WASD</kbd>
        <span>হাঁটো</span>
        <span className="opacity-40">•</span>
        <kbd className="px-1.5 py-0.5 rounded bg-white/15 text-amber-300 font-bold">Space</kbd>
        <span>হাত দেখাও</span>
      </div>

      {/* ডান কোণায় স্লিক "হাত দেখাও!" অ্যাকশন পিল */}
      <button
        type="button"
        onPointerDown={handlePress(onHandRaise)}
        disabled={!isReady}
        className={`pointer-events-auto relative px-5 py-3.5 rounded-full border-2 border-slate-950 font-extrabold flex items-center gap-2.5 shadow-xl transition overflow-hidden ${
          isActive
            ? 'bg-emerald-500 text-white scale-95'
            : isReady
              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 active:scale-95 cursor-pointer'
              : 'bg-slate-950/80 text-slate-300 cursor-not-allowed'
        }`}
      >
        {!isReady && !isActive && (
          <div
            className="absolute inset-y-0 left-0 bg-amber-400/25 transition-all duration-100"
            style={{ width: `${chargePercent}%` }}
          />
        )}
        <Hand className="w-5 h-5 relative z-10" />
        <span className="text-sm sm:text-base relative z-10 whitespace-nowrap">
          {isActive ? 'গাড়ি থামছে!' : isReady ? 'হাত দেখাও!' : `চার্জ ${chargePercent}%`}
        </span>
      </button>
    </div>
  );
}