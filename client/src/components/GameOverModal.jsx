import { useState } from 'react';
import { Check, Download, Home, Newspaper, RotateCcw, Share2, Sparkles, Trophy } from 'lucide-react';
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
  const todayStr = new Date().toLocaleDateString('bn-BD', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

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
    const shareText = `📰 দৈনিক ব্রেক লাগা — ব্রেকিং নিউজ!\n${district}-এর ${playerName} ঢাকার রাস্তায় ${lanesCrossed} লেন পার হয়ে ${score} স্কোর করে "${killedBy}"-এর হাতে ধরাশায়ী!\nখেতাব: ${survivalTitle}\n\nতুমি কতদূর টিকবে? 👉 ${url}`;

    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt('নিচের টেক্সট কপি করে বন্ধুদের পাঠাও:', shareText);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-3 overflow-y-auto">
      {/* "দৈনিক ব্রেক লাগা" খবরের কাগজ স্টাইল কার্ড */}
      <div className="w-full max-w-md bg-[#f7f2e7] text-slate-900 border-4 border-slate-950 rounded-2xl overflow-hidden arcade-card my-auto">
        {/* পত্রিকার মাস্টহেড */}
        <div className="px-4 pt-3 pb-2 border-b-4 border-double border-slate-900 text-center bg-[#efe8d5]">
          <div className="flex items-center justify-between text-[10px] font-bold text-slate-600 border-b border-slate-400 pb-1 mb-1">
            <span>ঢাকা সংস্করণ</span>
            <span>{todayStr}</span>
            <span>মূল্য: ফ্রি</span>
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <Newspaper className="w-5 h-5 text-rose-700" />
            <h2 className="font-rickshaw text-3xl sm:text-4xl text-slate-950 leading-none">
              দৈনিক ব্রেক লাগা
            </h2>
          </div>
          <p className="text-[10px] font-bold text-slate-600 mt-0.5">
            ঢাকার একমাত্র সড়ক দুর্ঘটনা ও জ্যাম-বিষয়ক বিশ্বস্ত দৈনিক
          </p>
        </div>

        <div className="p-4 space-y-3.5">
          {/* ব্রেকিং নিউজ হেডলাইন */}
          <div className="text-center border-b-2 border-slate-900/20 pb-3">
            <div className="flex items-center justify-center gap-1.5 mb-1.5">
              <span className="px-2 py-0.5 bg-rose-700 text-white text-[10px] font-extrabold uppercase tracking-wider rounded">
                ব্রেকিং নিউজ
              </span>
              {isNewBest && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-400 text-slate-950 text-[10px] font-extrabold rounded">
                  <Sparkles className="w-3 h-3" /> নতুন রেকর্ড!
                </span>
              )}
            </div>

            <h3 className="text-lg sm:text-xl font-extrabold text-slate-950 leading-snug">
              হাত দেখিয়েও বাঁচলেন না {district}-এর {playerName}; ঘাতক &ldquo;{killedBy}&rdquo;!
            </h3>
            <p className="text-xs text-slate-700 mt-1.5 italic leading-relaxed">
              &ldquo;{quote}&rdquo;
            </p>
          </div>

          {/* খবরের কাগজের পরিসংখ্যান কলাম */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-white/80 border-2 border-slate-900 rounded-xl p-2">
              <p className="text-[10px] font-bold text-slate-500">স্কোর</p>
              <p className="text-2xl font-extrabold text-slate-950 leading-tight">{score}</p>
            </div>
            <div className="bg-white/80 border-2 border-slate-900 rounded-xl p-2">
              <p className="text-[10px] font-bold text-slate-500">লেন পার</p>
              <p className="text-2xl font-extrabold text-emerald-700 leading-tight">{lanesCrossed}</p>
            </div>
            <div className="bg-white/80 border-2 border-slate-900 rounded-xl p-2">
              <p className="text-[10px] font-bold text-slate-500">র‍্যাংক</p>
              <p className="text-2xl font-extrabold text-sky-700 leading-tight">
                {savingScore ? '...' : rank ? `#${rank}` : '—'}
              </p>
            </div>
          </div>

          <p className="text-center text-xs font-bold text-slate-700 bg-amber-200/70 border border-amber-500/50 rounded-lg py-1.5">
            অর্জিত খেতাব: <span className="text-slate-950">{survivalTitle}</span>
          </p>

          {/* আবার খেলো */}
          <button
            type="button"
            onClick={onRestart}
            className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-lg border-2 border-slate-950 arcade-btn flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            আবার রাস্তায় নামো!
          </button>

          {/* শেয়ার ও ডাউনলোড */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleDownloadCard}
              className="py-2.5 px-2.5 rounded-xl bg-[#046c4e] hover:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              পত্রিকা ডাউনলোড (PNG)
            </button>

            <button
              type="button"
              onClick={handleCopyChallenge}
              className="py-2.5 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              {copied ? 'কপি হয়েছে!' : 'খবর শেয়ার করো'}
            </button>
          </div>

          {/* নিচের লিংক */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-300">
            <button
              type="button"
              onClick={onGoHome}
              className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-900 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Home className="w-4 h-4" />
              নাম/জেলা বদলাও
            </button>

            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-900 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-amber-600" />
              লিডারবোর্ড
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}