import { useCallback, useEffect, useRef, useState } from 'react';
import GameCanvas from './components/GameCanvas';
import GameHUD from './components/GameHUD';
import GameOverModal from './components/GameOverModal';
import LeaderboardModal from './components/LeaderboardModal';
import LiveStatsTicker from './components/LiveStatsTicker';
import MobileControls from './components/MobileControls';
import StartScreen from './components/StartScreen';
import { fetchStats, submitScore } from './services/api';
import { soundEngine } from './utils/soundEngine';

const INITIAL_HUD = {
  score: 0,
  lanesCrossed: 0,
  handRaisesUsed: 0,
  handActive: false,
  canRaiseHand: true,
  handActiveRatio: 0,
  cooldownRatio: 1,
  mudActive: false,
};

export default function App() {
  const [screen, setScreen] = useState('start'); // 'start' | 'playing'
  const [playerName, setPlayerName] = useState(
    () => localStorage.getItem('bl_playerName') || ''
  );
  const [district, setDistrict] = useState(
    () => localStorage.getItem('bl_district') || 'ঢাকা'
  );
  const [bestScore, setBestScore] = useState(
    () => Number(localStorage.getItem('bl_bestScore')) || 0
  );

  const [hud, setHud] = useState(INITIAL_HUD);
  const [muted, setMuted] = useState(false);
  const [gameOverInfo, setGameOverInfo] = useState(null);
  const [lastRank, setLastRank] = useState(null);
  const [isNewBest, setIsNewBest] = useState(false);
  const [savingScore, setSavingScore] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const canvasRef = useRef(null);
  const metaRef = useRef({ playerName, district, bestScore });

  useEffect(() => {
    metaRef.current = { playerName, district, bestScore };
  }, [playerName, district, bestScore]);

  const loadLiveStats = useCallback(async () => {
    try {
      const res = await fetchStats();
      setStats(res);
    } catch {
      // ব্যাকএন্ড অফলাইন থাকলেও গেম স্মুথলি চলবে
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLiveStats();
  }, [loadLiveStats]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const handleStartGame = () => {
    const cleanName = playerName.trim() || 'অজানা পথচারী';
    setPlayerName(cleanName);
    localStorage.setItem('bl_playerName', cleanName);
    localStorage.setItem('bl_district', district);

    // ইউজার ক্লিকে AudioContext আনলক করা
    soundEngine.init();
    setGameOverInfo(null);
    setLastRank(null);
    setIsNewBest(false);
    setHud(INITIAL_HUD);
    setScreen('playing');
  };

  const handleHudUpdate = useCallback((nextHud) => {
    setHud(nextHud);
  }, []);

  const handleGameOver = useCallback(
    async (info) => {
      setGameOverInfo(info);

      const { playerName: pName, district: pDist, bestScore: prevBest } = metaRef.current;
      const finalName = pName.trim() || 'অজানা পথচারী';

      if (info.score > prevBest) {
        setBestScore(info.score);
        setIsNewBest(true);
        localStorage.setItem('bl_bestScore', String(info.score));
      } else {
        setIsNewBest(false);
      }

      setSavingScore(true);
      try {
        const res = await submitScore({
          playerName: finalName,
          district: pDist,
          score: info.score,
          lanesCrossed: info.lanesCrossed,
          handRaisesUsed: info.handRaisesUsed,
          killedBy: info.killedBy,
        });
        setLastRank(res.rank || null);
        loadLiveStats();
      } catch {
        setLastRank(null);
      } finally {
        setSavingScore(false);
      }
    },
    [loadLiveStats]
  );

  const handleRestart = () => {
    setGameOverInfo(null);
    setLastRank(null);
    setIsNewBest(false);
    setHud(INITIAL_HUD);
    canvasRef.current?.restart();
  };

  const handleGoHome = () => {
    setGameOverInfo(null);
    setScreen('start');
    loadLiveStats();
  };

  return (
    <div className="min-h-screen dhaka-day-bg flex flex-col justify-between">
      <main className="flex-1 flex flex-col items-center justify-center py-3 px-2">
        {screen === 'start' ? (
          <StartScreen
            playerName={playerName}
            setPlayerName={setPlayerName}
            district={district}
            setDistrict={setDistrict}
            bestScore={bestScore}
            onStartGame={handleStartGame}
            onOpenLeaderboard={() => setLeaderboardOpen(true)}
            statsSlot={<LiveStatsTicker stats={stats} loading={statsLoading} />}
          />
        ) : (
          <div className="w-full max-w-[500px] mx-auto">
            <GameHUD
              hud={hud}
              playerName={playerName || 'অজানা পথচারী'}
              district={district}
              bestScore={bestScore}
              muted={muted}
              onToggleMute={handleToggleMute}
              onOpenLeaderboard={() => setLeaderboardOpen(true)}
              onGoHome={handleGoHome}
            />

            <GameCanvas
              ref={canvasRef}
              isActive={!gameOverInfo && !leaderboardOpen}
              onHudUpdate={handleHudUpdate}
              onGameOver={handleGameOver}
            />

            <MobileControls
              hud={hud}
              onMove={(dx, dy) => canvasRef.current?.move(dx, dy)}
              onHandRaise={() => canvasRef.current?.raiseHand()}
            />

            {/* আপডেট #1: লাইট ব্যাকগ্রাউন্ডের জন্য ডার্ক টেক্সট */}
            <p className="text-center text-xs text-slate-600 mt-2.5 hidden sm:block">
              কিবোর্ড: <strong className="text-slate-900">Arrow / WASD</strong> দিয়ে হাঁটো •{' '}
              <strong className="text-slate-900">Space / E</strong> দিয়ে হাত দেখাও!
            </p>
          </div>
        )}
      </main>

      {/* আপডেট #2: লাইট ফুটার বর্ডার ও টেক্সট */}
      <footer className="py-2.5 text-center text-xs text-slate-500 border-t border-slate-200/80">
        ব্রেক লাগা! 🚦 — ঢাকার রাস্তার ভালোবাসা ও আতঙ্ক থেকে তৈরি
      </footer>

      <GameOverModal
        gameOverInfo={gameOverInfo}
        playerName={playerName || 'অজানা পথচারী'}
        district={district}
        rank={lastRank}
        isNewBest={isNewBest}
        savingScore={savingScore}
        onRestart={handleRestart}
        onOpenLeaderboard={() => setLeaderboardOpen(true)}
        onGoHome={handleGoHome}
      />

      <LeaderboardModal
        isOpen={leaderboardOpen}
        onClose={() => setLeaderboardOpen(false)}
        currentPlayerName={playerName}
        currentDistrict={district}
      />
    </div>
  );
}