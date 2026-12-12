import { useCallback, useEffect, useRef, useState } from 'react';
import GameCanvas from './components/GameCanvas';
import GameHUD from './components/GameHUD';
import GameOverModal from './components/GameOverModal';
import LeaderboardModal from './components/LeaderboardModal';
import MobileControls from './components/MobileControls';
import StartScreen from './components/StartScreen';
import { fetchStats, submitScore } from './services/api';
import { soundEngine } from './utils/soundEngine';

const INITIAL_HUD = {
  score: 0,
  lanesCrossed: 0,
  charge: 100,
  handActive: false,
  canRaiseHand: true,
  mudActive: false,
  landmark: 'মিরপুর ১০ গোলচত্বর',
  toastText: '',
  paused: false,
  nearbyEntities: [],
};

const VALID_CHARS = ['student', 'office', 'mama'];
const THEME_ORDER = ['day', 'evening', 'rain'];

export default function App() {
  const [screen, setScreen] = useState('start');
  const [playerName, setPlayerName] = useState(
    () => localStorage.getItem('bl_playerName') || ''
  );
  const [district, setDistrict] = useState(
    () => localStorage.getItem('bl_district') || 'ঢাকা'
  );
  const [character, setCharacter] = useState(() => {
    const saved = localStorage.getItem('bl_character');
    return VALID_CHARS.includes(saved) ? saved : 'student';
  });
  const [theme, setTheme] = useState(
    () => localStorage.getItem('bl_theme') || 'day'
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

  const canvasRef = useRef(null);
  const metaRef = useRef({ playerName, district, bestScore });

  useEffect(() => {
    metaRef.current = { playerName, district, bestScore };
  }, [playerName, district, bestScore]);

  useEffect(() => {
    localStorage.setItem('bl_character', character);
  }, [character]);

  useEffect(() => {
    localStorage.setItem('bl_theme', theme);
  }, [theme]);

  const loadLiveStats = useCallback(async () => {
    try {
      const res = await fetchStats();
      setStats(res);
    } catch {
      // অফলাইন হলেও চলবে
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

  const handleCycleTheme = () => {
    soundEngine.init();
    soundEngine.playStep();
    const nextIdx = (THEME_ORDER.indexOf(theme) + 1) % THEME_ORDER.length;
    setTheme(THEME_ORDER[nextIdx]);
  };

  const handleTogglePause = () => {
    canvasRef.current?.togglePause(!hud.paused);
  };

  const handleStartGame = () => {
    const cleanName = playerName.trim() || 'অজানা পথচারী';
    setPlayerName(cleanName);
    localStorage.setItem('bl_playerName', cleanName);
    localStorage.setItem('bl_district', district);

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
    <div className="relative w-screen h-screen overflow-hidden bg-sky-900">
      <GameCanvas
        ref={canvasRef}
        demoMode={screen === 'start'}
        isActive={screen === 'playing' && !gameOverInfo && !leaderboardOpen}
        theme={theme}
        character={character}
        onHudUpdate={handleHudUpdate}
        onGameOver={handleGameOver}
      />

      {screen === 'start' ? (
        <StartScreen
          playerName={playerName}
          setPlayerName={setPlayerName}
          district={district}
          setDistrict={setDistrict}
          character={character}
          setCharacter={setCharacter}
          theme={theme}
          setTheme={setTheme}
          muted={muted}
          onToggleMute={handleToggleMute}
          stats={stats}
          onStartGame={handleStartGame}
          onOpenLeaderboard={() => setLeaderboardOpen(true)}
        />
      ) : (
        <>
          <GameHUD
            hud={hud}
            bestScore={bestScore}
            muted={muted}
            theme={theme}
            stats={stats}
            onCycleTheme={handleCycleTheme}
            onToggleMute={handleToggleMute}
            onTogglePause={handleTogglePause}
            onOpenLeaderboard={() => setLeaderboardOpen(true)}
            onGoHome={handleGoHome}
          />

          <MobileControls
            hud={hud}
            onMove={(dx, dz) => canvasRef.current?.move(dx, dz)}
            onHandRaise={() => canvasRef.current?.raiseHand()}
          />
        </>
      )}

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