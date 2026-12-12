import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Hand } from 'lucide-react';

export default function MobileControls({ onMove, onHandRaise, hud }) {
  const isReady = hud?.canRaiseHand;
  const isActive = hud?.handActive;

  const press = (fn) => (e) => {
    e.preventDefault();
    fn();
  };

  return (
    <div className="fixed bottom-12 left-4 right-4 z-20 pointer-events-none flex items-end justify-between select-none">
      {/* মোবাইলে ৪-মুখী হাঁটার D-Pad */}
      <div className="md:hidden pointer-events-auto grid grid-cols-3 gap-1.5 w-36 bg-slate-950/60 backdrop-blur-md p-2 rounded-2xl border border-white/20">
        <div />
        <button
          type="button"
          onPointerDown={press(() => onMove(0, 1))}
          aria-label="সামনে"
          className="h-11 rounded-xl bg-white/15 active:bg-amber-400 active:text-slate-950 text-white flex items-center justify-center"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div />
        <button
          type="button"
          onPointerDown={press(() => onMove(-1, 0))}
          aria-label="বামে"
          className="h-11 rounded-xl bg-white/15 active:bg-amber-400 active:text-slate-950 text-white flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onPointerDown={press(() => onMove(0, -1))}
          aria-label="পেছনে"
          className="h-11 rounded-xl bg-white/15 active:bg-amber-400 active:text-slate-950 text-white flex items-center justify-center"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
        <button
          type="button"
          onPointerDown={press(() => onMove(1, 0))}
          aria-label="ডানে"
          className="h-11 rounded-xl bg-white/15 active:bg-amber-400 active:text-slate-950 text-white flex items-center justify-center"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      {/* ডেস্কটপে ছোট্ট কন্ট্রোল গাইড */}
      <div className="hidden md:flex items-center gap-2 bg-slate-950/70 backdrop-blur-md text-white/90 text-xs px-3.5 py-2 rounded-full border border-white/20">
        <kbd className="px-1.5 py-0.5 rounded bg-white/15 text-amber-300 font-bold">W A S D</kbd>
        <span>রাস্তা পার হও</span>
        <span className="opacity-40">•</span>
        <kbd className="px-1.5 py-0.5 rounded bg-white/15 text-amber-300 font-bold">Space</kbd>
        <span>হাত দেখাও!</span>
      </div>

      {/* ডান কোণায় "হাত দেখাও!" বাটন */}
      <button
        type="button"
        onPointerDown={press(onHandRaise)}
        disabled={!isReady}
        className={`pointer-events-auto px-5 py-3 rounded-full border-2 border-slate-950 font-extrabold flex items-center gap-2 shadow-xl transition ${
          isActive
            ? 'bg-emerald-500 text-white scale-95'
            : isReady
              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 active:scale-95 cursor-pointer'
              : 'bg-slate-950/80 text-slate-400 cursor-not-allowed'
        }`}
      >
        <Hand className="w-5 h-5" />
        <span className="text-sm sm:text-base">
          {isActive ? 'হাত তোলা আছে!' : isReady ? 'হাত দেখাও! [Space]' : 'চার্জ হচ্ছে...'}
        </span>
      </button>
    </div>
  );
}