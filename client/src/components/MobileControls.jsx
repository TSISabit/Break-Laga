import { ChevronLeft, ChevronRight, Hand } from 'lucide-react';

export default function MobileControls({ onSteer, onHandRaise, hud }) {
  const isReady = hud?.canRaiseHand;
  const isActive = hud?.handActive;

  return (
    <div className="fixed bottom-12 left-4 right-4 z-20 pointer-events-none flex items-end justify-between select-none">
      {/* মোবাইলে ডান-বাম স্টিয়ারিং বাটন */}
      <div className="md:hidden pointer-events-auto flex items-center gap-2">
        <button
          type="button"
          onPointerDown={() => onSteer(-1)}
          onPointerUp={() => onSteer(0)}
          onPointerLeave={() => onSteer(0)}
          className="w-14 h-14 rounded-2xl bg-slate-950/70 active:bg-amber-400 active:text-slate-950 text-white border border-white/25 flex items-center justify-center backdrop-blur-md"
        >
          <ChevronLeft className="w-8 h-8" />
        </button>
        <button
          type="button"
          onPointerDown={() => onSteer(1)}
          onPointerUp={() => onSteer(0)}
          onPointerLeave={() => onSteer(0)}
          className="w-14 h-14 rounded-2xl bg-slate-950/70 active:bg-amber-400 active:text-slate-950 text-white border border-white/25 flex items-center justify-center backdrop-blur-md"
        >
          <ChevronRight className="w-8 h-8" />
        </button>
      </div>

      {/* ডেস্কটপে ছোট্ট কন্ট্রোল হিন্ট */}
      <div className="hidden md:flex items-center gap-2 bg-slate-950/70 backdrop-blur-md text-white/90 text-xs px-3.5 py-2 rounded-full border border-white/20">
        <kbd className="px-1.5 py-0.5 rounded bg-white/15 text-amber-300 font-bold">A / D</kbd>
        <span>কাটাও</span>
        <span className="opacity-40">•</span>
        <kbd className="px-1.5 py-0.5 rounded bg-white/15 text-amber-300 font-bold">W / S</kbd>
        <span>স্পিড</span>
        <span className="opacity-40">•</span>
        <kbd className="px-1.5 py-0.5 rounded bg-white/15 text-amber-300 font-bold">Space</kbd>
        <span>হাত দেখাও</span>
      </div>

      {/* ডান কোণায় "হাত দেখাও!" বাটন */}
      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault();
          onHandRaise();
        }}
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
          {isActive ? 'গাড়ি থামছে!' : isReady ? 'হাত দেখাও! [Space]' : 'চার্জ হচ্ছে...'}
        </span>
      </button>
    </div>
  );
}