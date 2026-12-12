import {
  CloudRain,
  Home,
  Pause,
  Play,
  Sun,
  Sunset,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
function toBn(num) {
  return String(Math.floor(num || 0)).replace(/\d/g, (d) => BN_DIGITS[d]);
}

export default function GameHUD({
  hud,
  bestScore,
  muted,
  theme,
  stats,
  onCycleTheme,
  onToggleMute,
  onTogglePause,
  onOpenLeaderboard,
  onGoHome,
}) {
  const ThemeIcon = theme === 'rain' ? CloudRain : theme === 'evening' ? Sunset : Sun;
  const charge = hud?.charge ?? 100;
  const entities = hud?.nearbyEntities || [];

  const tickerText = `• ঢাকার রাস্তায় আজ মোট ${toBn(stats?.totalRuns || 1)} বার রাস্তা পার হওয়ার চেষ্টা হয়েছে   •   ব্রেকিং: হাত দেখিয়েও তুরাগ বাস ও লেগুনা থামানো যাচ্ছে না   •   সতর্কতা: লাল কাপড় বাঁধা খোলা ম্যানহোল থেকে দূরে থাকুন   •   সেরা ওস্তাদ: ${stats?.highestRun ? `${stats.highestRun.playerName} (${toBn(stats.highestRun.score)})` : 'তুমিই প্রথম রেকর্ড গড়ো!'}   •   [Space] চাপলে রিকশা, সিএনজি ও প্রাইভেট কার ব্রেক ধরবে!`;

  return (
    <>
      {/* কাদা-পানি ছিটার স্ক্রিন ওভারলে */}
      {hud?.mudActive && (
        <div className="fixed inset-0 z-10 pointer-events-none bg-amber-950/35 backdrop-blur-[1px] transition-opacity" />
      )}

      {/* টপ HUD */}
      <div className="fixed top-3 left-3 right-3 z-20 pointer-events-none flex items-start justify-between">
        {/* টপ-বাম: ঠিক স্ক্রিনশটের মতো বাংলা স্কোর + সেরা রেকর্ড ব্যাজ */}
        <div className="pointer-events-auto space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-0.5 rounded-full bg-slate-950/80 border border-white/20 text-[11px] font-bold text-white shadow">
              ব্রেক স্কোর
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-800/90 border border-emerald-400/50 text-[11px] font-bold text-emerald-100 shadow">
              সেরা {toBn(Math.max(bestScore || 0, hud?.score || 0))}
            </span>
          </div>
          <div className="text-5xl sm:text-6xl font-extrabold text-amber-400 drop-shadow-[0_4px_0_rgba(15,23,42,1)] leading-none pl-1">
            {toBn(hud?.score || 0)}
          </div>
          {hud?.speedKmh > 0 && (
            <span className="inline-block px-2 py-0.5 rounded bg-slate-950/65 text-[10px] font-bold text-slate-200">
              গতি: {toBn(hud.speedKmh)} কিমি/ঘণ্টা
            </span>
          )}
        </div>

        {/* মাঝখানে ফ্লোটিং টোস্ট (একটুর জন্য / হর্ন / এলাকা) */}
        {hud?.toastText && (
          <div className="hidden sm:block bg-slate-950/85 border-2 border-amber-400 text-amber-300 text-sm font-extrabold px-4 py-1.5 rounded-full shadow-2xl animate-bounce">
            {hud.toastText}
          </div>
        )}

        {/* টপ-ডান: সবুজ চার্জ পিল + গোল GTA মিনিম্যাপ রাডার + অ্যাকশন আইকন */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          {/* সবুজ চার্জ বার (হাত দেখানোর পাওয়ার) */}
          <div className="flex items-center gap-1.5 bg-slate-950/80 border border-white/25 rounded-full px-2.5 py-1 shadow-lg">
            <Zap className={`w-3.5 h-3.5 ${charge >= 35 ? 'text-emerald-400 fill-emerald-400' : 'text-rose-400'}`} />
            <div className="w-16 h-2.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  hud?.handActive
                    ? 'bg-amber-400'
                    : charge >= 35
                      ? 'bg-emerald-500'
                      : 'bg-rose-500'
                }`}
                style={{ width: `${charge}%` }}
              />
            </div>
            <span className="text-[11px] font-extrabold text-white">{toBn(charge)}%</span>
          </div>

          {/* লাইভ গোল মিনিম্যাপ রাডার */}
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-slate-900/85 border-[3px] border-amber-200/85 shadow-2xl overflow-hidden backdrop-blur-xs">
            {/* মিনিম্যাপে রাস্তার দাগ ও হলুদ ডিভাইডার */}
            <div className="absolute inset-y-0 left-[22%] right-[30%] bg-slate-700/75" />
            <div className="absolute inset-y-0 right-[27%] w-1 bg-amber-400/80" />
            <div className="absolute inset-x-0 top-1/2 h-px bg-white/15" />

            {/* আশপাশের গাড়ির লাইভ ডট */}
            {entities.map((en, i) => {
              const leftPct = Math.max(12, Math.min(88, 50 + en.dx * 42));
              const topPct = Math.max(10, Math.min(90, 68 + en.dz * 58));
              const dotColor =
                en.type === 'bus' || en.type === 'leguna'
                  ? 'bg-rose-500'
                  : en.type === 'wrongBike'
                    ? 'bg-amber-400'
                    : 'bg-sky-300';
              return (
                <span
                  key={i}
                  className={`absolute w-2 h-2 rounded-full ${dotColor} -translate-x-1/2 -translate-y-1/2`}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                />
              );
            })}

            {/* প্লেয়ার তীর (সেন্টার) */}
            <div className="absolute left-1/2 top-[68%] -translate-x-1/2 -translate-y-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[11px] border-b-emerald-400 drop-shadow" />
          </div>

          {/* এলাকা / স্ট্যাটাস পিল */}
          <div className="px-2.5 py-0.5 rounded-full bg-slate-950/85 border border-white/20 text-[10px] sm:text-[11px] font-bold text-amber-300 shadow">
            📍 {hud?.landmark || 'মিরপুর ১০'}
          </div>

          {/* গোল কন্ট্রোল বাটন সারি */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onTogglePause}
              title={hud?.paused ? 'চালু করো' : 'পজ করো'}
              className="w-8 h-8 rounded-full bg-slate-950/85 hover:bg-slate-800 text-white border border-white/25 flex items-center justify-center shadow cursor-pointer"
            >
              {hud?.paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              title="সাউন্ড"
              className="w-8 h-8 rounded-full bg-slate-950/85 hover:bg-slate-800 text-white border border-white/25 flex items-center justify-center shadow cursor-pointer"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={onCycleTheme}
              title="আবহাওয়া"
              className="w-8 h-8 rounded-full bg-slate-950/85 hover:bg-slate-800 text-amber-300 border border-white/25 flex items-center justify-center shadow cursor-pointer"
            >
              <ThemeIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onOpenLeaderboard}
              title="লিডারবোর্ড"
              className="w-8 h-8 rounded-full bg-slate-950/85 hover:bg-slate-800 text-amber-400 border border-white/25 flex items-center justify-center shadow cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onGoHome}
              title="হোম"
              className="w-8 h-8 rounded-full bg-slate-950/85 hover:bg-slate-800 text-white border border-white/25 flex items-center justify-center shadow cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* নিচে একদম বাংলা টিভি চ্যানেলের মতো স্ক্রলিং "সর্বশেষ" ব্রেকিং নিউজ টিকার! */}
      <div className="fixed bottom-0 left-0 right-0 z-20 h-9 bg-[#0b2545] border-t-2 border-amber-400 flex items-center overflow-hidden shadow-2xl">
        <div className="shrink-0 h-full px-3.5 bg-amber-500 text-slate-950 font-extrabold text-xs sm:text-sm flex items-center shadow-md z-10">
          সর্বশেষ
        </div>

        <div className="flex-1 overflow-hidden whitespace-nowrap">
          <div className="inline-block animate-ticker text-xs sm:text-sm font-semibold text-white/95 pl-6">
            {tickerText} &nbsp;&nbsp;&nbsp;&nbsp; {tickerText}
          </div>
        </div>

        <div className="hidden sm:flex shrink-0 h-full px-3 bg-[#061830] border-l border-white/15 text-amber-300 font-extrabold text-xs items-center">
          BreakLaga
        </div>
      </div>
    </>
  );
}