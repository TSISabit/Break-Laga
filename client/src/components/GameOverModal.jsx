import { useState } from 'react';
import {
  Check,
  Download,
  Home,
  RotateCcw,
  Share2,
  Skull,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { getSurvivalTitle } from '../data/dhakaData';
import { downloadDeathCard } from '../utils/deathCardGenerator';

export default function GameOverModal({
  gameOverInfo,
  playerName,
  district,
  rank,
  isNewBest,
  savingScore,
  onRestart,
  onOpenLeaderboard,
  onGoHome,
}) {
  const [copied, setCopied] = useState(false);

  if (!gameOverInfo) return null;

  const { score, lanesCrossed, killedBy, quote } = gameOverInfo;
  const survivalTitle = getSurvivalTitle(score);

  const handleDownloadCard = () => {
    downloadDeathCard({
      playerName,
      district,
      score,
      lanesCrossed,
      killedBy,
      quote,
      rank,
    });
  };

  const handleCopyChallenge = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const shareText = `🚦 ব্রেক লাগা! (ঢাকার রাস্তা পারাপার গেম)\nআমি (${district}) ${lanesCrossed}টি লেন পার হয়ে ${score} স্কোর করেছি!\n💥 খুনী: ${killedBy}\nখেতাব: ${survivalTitle}\n\nদেখি আমার স্কোর ভাঙতে পারো কি না! 👉 ${url}`;

    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt('নিচের টেক্সট কপি করে বন্ধুদের পাঠাও:', shareText);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-3 overflow-y-auto">
      <div className="w-full max-w-md bg-white border-2 border-slate-900 rounded-3xl overflow-hidden arcade-card my-auto">
        {/* হেডার */}
        <div className="bg-rose-600 text-white border-b-2 border-slate-900 px-5 py-4 text-center">
          {isNewBest && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-300 text-slate-950 text-xs font-extrabold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              নতুন ব্যক্তিগত রেকর্ড!
            </span>
          )}
          <div className="flex items-center justify-center gap-2">
            <Skull className="w-6 h-6" />
            <h2 className="text-2xl font-extrabold">ব্রেক লাগে নাই মামা!</h2>
          </div>
          <p className="text-xs text-rose-100 mt-1">
            খেতাব: <strong className="text-white">{survivalTitle}</strong>
          </p>
        </div>

        <div className="p-5 space-y-4">
          {/* খুনি গাড়ি ও ফানি কোট */}
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-center">
            <p className="text-xs text-rose-700 font-semibold">তোমাকে থামিয়ে দিয়েছে:</p>
            <p className="text-xl font-extrabold text-slate-900 mt-0.5">💥 {killedBy}</p>
            <p className="text-xs text-slate-600 mt-2 italic leading-relaxed">
              &ldquo;{quote}&rdquo;
            </p>
          </div>

          {/* স্কোর গ্রিড */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-2.5">
              <p className="text-[11px] text-slate-500 font-semibold">স্কোর</p>
              <p className="text-2xl font-extrabold text-slate-900">{score}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-2.5">
              <p className="text-[11px] text-slate-500 font-semibold">লেন পার</p>
              <p className="text-2xl font-extrabold text-emerald-700">{lanesCrossed}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-2.5">
              <p className="text-[11px] text-slate-500 font-semibold">র‍্যাংক</p>
              <p className="text-2xl font-extrabold text-sky-700">
                {savingScore ? '...' : rank ? `#${rank}` : '—'}
              </p>
            </div>
          </div>

          {/* আবার খেলো */}
          <button
            type="button"
            onClick={onRestart}
            className="w-full py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-lg border-2 border-slate-900 arcade-btn flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            আবার রাস্তায় নামো!
          </button>

          {/* শেয়ার বাটন */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadCard}
              className="py-2.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              ডেথ কার্ড (PNG)
            </button>

            <button
              type="button"
              onClick={handleCopyChallenge}
              className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              {copied ? 'কপি হয়েছে!' : 'বন্ধুদের চ্যালেঞ্জ কপি'}
            </button>
          </div>

          {/* ফুটার নেভিগেশন */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onGoHome}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Home className="w-4 h-4" />
              নাম/জেলা বদলাও
            </button>

            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-amber-600" />
              লিডারবোর্ড দেখো
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}