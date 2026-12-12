import { Activity, Skull, Trophy } from 'lucide-react';

export default function LiveStatsTicker({ stats, loading }) {
  if (loading) {
    return (
      <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-center text-[11px] text-slate-300 animate-pulse">
        লাইভ ঢাকার রাস্তার খবর লোড হচ্ছে...
      </div>
    );
  }

  if (!stats) return null;

  const topKiller = stats.topKillers?.[0];

  return (
    <div className="rounded-xl bg-white/8 border border-white/15 px-3 py-2 space-y-1.5 text-[11px]">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 font-bold text-emerald-300">
          <Activity className="w-3.5 h-3.5" />
          লাইভ ঢাকা রিপোর্ট
        </span>
        <span className="text-slate-300 font-semibold">মোট খেলা: {stats.totalRuns || 0} বার</span>
      </div>

      <div className="flex items-center justify-between gap-2 text-slate-200">
        <span className="flex items-center gap-1 truncate">
          <Skull className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          শীর্ষ খুনি: <strong className="text-white">{topKiller ? topKiller.vehicle : 'কেউ না'}</strong>
        </span>
        <span className="flex items-center gap-1 truncate">
          <Trophy className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          সেরা:{' '}
          <strong className="text-amber-300">
            {stats.highestRun ? `${stats.highestRun.playerName} (${stats.highestRun.score})` : '—'}
          </strong>
        </span>
      </div>
    </div>
  );
}