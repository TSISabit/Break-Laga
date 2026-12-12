import { Flame, Skull } from 'lucide-react';

export default function LiveStatsTicker({ stats, loading }) {
  if (loading) {
    return (
      <div className="rounded-xl bg-zinc-900/80 border border-zinc-800 p-3 text-center text-xs text-zinc-400 animate-pulse">
        ঢাকার রাস্তার লাইভ দুর্ঘটনার হিসাব লোড হচ্ছে...
      </div>
    );
  }

  if (!stats) return null;

  const topKiller = stats.topKillers?.[0];

  return (
    <div className="rounded-xl bg-zinc-900/90 border border-amber-500/40 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-1.5 font-bold text-amber-400">
          <Flame className="w-4 h-4 animate-pulse" />
          লাইভ ঢাকার রাস্তা রিপোর্ট
        </span>
        <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold">
          মোট চেষ্টা: {stats.totalRuns || 0} বার
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <div className="bg-black/40 rounded-lg px-2.5 py-2 flex items-center gap-2">
          <Skull className="w-4 h-4 text-rose-400 shrink-0" />
          <div className="truncate">
            <span className="text-zinc-400">সবচেয়ে ভয়ংকর খুনি: </span>
            <strong className="text-white">
              {topKiller ? `${topKiller.vehicle} (${topKiller.count})` : 'লেগুনা'}
            </strong>
          </div>
        </div>

        <div className="bg-black/40 rounded-lg px-2.5 py-2 truncate">
          <span className="text-zinc-400">বর্তমান ওস্তাদ: </span>
          <strong className="text-yellow-300">
            {stats.highestRun
              ? `${stats.highestRun.playerName} (${stats.highestRun.score})`
              : 'এখনো কেউ নেই'}
          </strong>
        </div>
      </div>
    </div>
  );
}