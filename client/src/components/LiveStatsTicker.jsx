import { Activity, Skull, Trophy } from 'lucide-react';

export default function LiveStatsTicker({ stats, loading }) {
  if (loading) {
    return (
      <div className="rounded-2xl bg-slate-100 border border-slate-200 p-3 text-center text-xs text-slate-500 animate-pulse">
        লাইভ ঢাকার রাস্তা রিপোর্ট লোড হচ্ছে...
      </div>
    );
  }

  if (!stats) return null;

  const topKiller = stats.topKillers?.[0];

  return (
    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-1.5 font-bold text-slate-800">
          <Activity className="w-4 h-4 text-emerald-600" />
          লাইভ রাস্তার রিপোর্ট
        </span>
        <span className="px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 font-bold">
          মোট খেলা: {stats.totalRuns || 0} বার
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <div className="bg-white border border-slate-200 rounded-xl px-3 py-2 flex items-center gap-2">
          <Skull className="w-4 h-4 text-rose-600 shrink-0" />
          <div className="truncate text-slate-600">
            শীর্ষ খুনি:{' '}
            <strong className="text-slate-900">
              {topKiller ? `${topKiller.vehicle} (${topKiller.count})` : 'এখনো কেউ নেই'}
            </strong>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl px-3 py-2 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-600 shrink-0" />
          <div className="truncate text-slate-600">
            সেরা স্কোর:{' '}
            <strong className="text-slate-900">
              {stats.highestRun
                ? `${stats.highestRun.playerName} (${stats.highestRun.score})`
                : 'প্রথম রেকর্ড গড়ো!'}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
}