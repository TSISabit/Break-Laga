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
      // ক্লিপবোর্ড পারমিশন না থাকলে ফলব্যাক
      window.prompt('নিচের টেক্সট কপি করে বন্ধুদের পাঠাও:', shareText);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 overflow-y-auto">
      <div className="w-full max-w-md rickshaw-border p-1 rounded-3xl dhaka-signboard my-auto">
        <div className="bg-[#15181c] rounded-[22px] overflow-hidden">
          <div className="h-3 dhaka-divider-stripe" />

          {/* হেডার */}
          <div className="bg-rose-950/90 border-b-2 border-rose-500/60 px-5 py-4 text-center relative">
            {isNewBest && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-yellow-400 text-black text-xs font-extrabold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                নতুন ব্যক্তিগত রেকর্ড!
              </span>
            )}
            <div className="flex items-center justify-center gap-2 text-rose-300">
              <Skull className="w-6 h-6" />
              <h2 className="text-2xl font-extrabold text-white">ব্রেক লাগে নাই মামা!</h2>
            </div>
            <p className="text-xs text-rose-200 mt-1">
              খেতাব: <strong className="text-yellow-300">{survivalTitle}</strong>
            </p>
          </div>

          <div className="p-5 space-y-4">
            {/* খুনি গাড়ি ও ফানি কোট */}
            <div className="rounded-2xl bg-rose-950/40 border border-rose-700/60 p-3.5 text-center">
              <p className="text-xs text-rose-300">তোমাকে উড়ায় নিয়ে গেছে:</p>
              <p className="text-xl font-extrabold text-white mt-0.5">💥 {killedBy}</p>
              <p className="text-xs text-yellow-200/95 mt-2 italic leading-relaxed">
                &ldquo;{quote}&rdquo;
              </p>
            </div>

            {/* স্কোর গ্রিড */}
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-2.5">
                <p className="text-[11px] text-zinc-400">স্কোর</p>
                <p className="text-2xl font-extrabold text-yellow-400">{score}</p>
              </div>
              <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-2.5">
                <p className="text-[11px] text-zinc-400">লেন পার</p>
                <p className="text-2xl font-extrabold text-emerald-400">{lanesCrossed}</p>
              </div>
              <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-2.5">
                <p className="text-[11px] text-zinc-400">র‍্যাংক</p>
                <p className="text-2xl font-extrabold text-sky-400">
                  {savingScore ? '...' : rank ? `#${rank}` : '—'}
                </p>
              </div>
            </div>

            {/* প্রাইমারি অ্যাকশন: আবার খেলো */}
            <button
              type="button"
              onClick={onRestart}
              className="w-full py-3.5 rounded-2xl bg-yellow-400 hover:bg-yellow-300 active:scale-[0.99] text-black font-extrabold text-lg border-b-4 border-amber-700 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
              আবার রাস্তায় নামো!
            </button>

            {/* ভাইরাল শেয়ার বাটনগুলো */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadCard}
                className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                ডেথ কার্ড ডাউনলোড (PNG)
              </button>

              <button
                type="button"
                onClick={handleCopyChallenge}
                className="py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                {copied ? 'কপি হয়েছে! শেয়ার করো' : 'বন্ধুদের চ্যালেঞ্জ কপি'}
              </button>
            </div>

            {/* নিচের নেভিগেশন */}
            <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
              <button
                type="button"
                onClick={onGoHome}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Home className="w-4 h-4" />
                নাম/জেলা বদলাও
              </button>

              <button
                type="button"
                onClick={onOpenLeaderboard}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-yellow-300 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Trophy className="w-4 h-4" />
                লিডারবোর্ড দেখো
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}