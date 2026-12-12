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
    <div className="w-full max-w-[480px] mx-auto mt-3 px-2 select-none">
      <div className="flex items-center justify-between gap-3 bg-zinc-900/95 border-2 border-zinc-700 rounded-2xl p-3 shadow-xl">
        {/* বাম পাশে ডিরেকশনাল D-Pad */}
        <div className="grid grid-cols-3 gap-1.5 w-40">
          <div />
          <button
            type="button"
            onPointerDown={handlePress(() => onMove(0, 1))}
            aria-label="সামনে যাও"
            className="h-12 rounded-xl bg-zinc-800 hover:bg-zinc-700 active:scale-95 active:bg-yellow-400 active:text-black border-b-4 border-black flex items-center justify-center transition"
          >
            <ArrowUp className="w-6 h-6" />
          </button>
          <div />

          <button
            type="button"
            onPointerDown={handlePress(() => onMove(-1, 0))}
            aria-label="বামে যাও"
            className="h-12 rounded-xl bg-zinc-800 hover:bg-zinc-700 active:scale-95 active:bg-yellow-400 active:text-black border-b-4 border-black flex items-center justify-center transition"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <button
            type="button"
            onPointerDown={handlePress(() => onMove(0, -1))}
            aria-label="পেছনে যাও"
            className="h-12 rounded-xl bg-zinc-800 hover:bg-zinc-700 active:scale-95 active:bg-yellow-400 active:text-black border-b-4 border-black flex items-center justify-center transition"
          >
            <ArrowDown className="w-6 h-6" />
          </button>
          <button
            type="button"
            onPointerDown={handlePress(() => onMove(1, 0))}
            aria-label="ডানে যাও"
            className="h-12 rounded-xl bg-zinc-800 hover:bg-zinc-700 active:scale-95 active:bg-yellow-400 active:text-black border-b-4 border-black flex items-center justify-center transition"
          >
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>

        {/* ডান পাশে মেইন সুপারপাওয়ার বাটন: হাত দেখাও! */}
        <div className="flex-1 flex flex-col items-center">
          <button
            type="button"
            onPointerDown={handlePress(onHandRaise)}
            disabled={!isReady}
            className={`relative w-full h-24 rounded-2xl border-b-4 border-black font-bold flex flex-col items-center justify-center gap-1 transition overflow-hidden ${
              isActive
                ? 'bg-emerald-500 text-black scale-[0.98]'
                : isReady
                  ? 'bg-yellow-400 hover:bg-yellow-300 text-black active:scale-95 shadow-[0_0_20px_rgba(250,204,21,0.45)]'
                  : 'bg-zinc-800 text-zinc-400 cursor-not-allowed'
            }`}
          >
            {/* কুলডাউন চার্জিং বার */}
            {!isReady && !isActive && (
              <div
                className="absolute bottom-0 left-0 h-2 bg-yellow-400/80 transition-all duration-100"
                style={{ width: `${chargePercent}%` }}
              />
            )}

            <Hand className={`w-7 h-7 ${isReady ? 'animate-bounce' : ''}`} />
            <span className="text-lg leading-none">
              {isActive ? 'গাড়ি থামছে!' : isReady ? 'হাত দেখাও!' : `চার্জ ${chargePercent}%`}
            </span>
            <span className="text-[11px] opacity-80">
              {isReady ? '[Space] বা ট্যাপ করো' : 'বাস-লেগুনা থামবে না!'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}