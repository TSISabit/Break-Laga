import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { PLAYABLE_WIDTH } from '../engine/laneGenerator';
import {
  HAND_RAISE_COOLDOWN,
  HAND_RAISE_DURATION,
  createInitialGameState,
  triggerHandRaise,
  tryMovePlayer,
  updateGameState,
} from '../engine/gamePhysics';
import { drawDhakaStreet } from '../engine/streetRenderer';
import { drawPlayerAndEffects } from '../engine/playerRenderer';

const GameCanvas = forwardRef(function GameCanvas(
  { demoMode = false, isActive = false, onHudUpdate, onGameOver },
  ref
) {
  const canvasRef = useRef(null);
  const stateRef = useRef(createInitialGameState(demoMode));
  const gameOverFiredRef = useRef(false);
  const lastHudSyncRef = useRef(0);
  const touchStartRef = useRef(null);

  const syncHudNow = () => {
    if (stateRef.current.demoMode) return;
    const s = stateRef.current;
    onHudUpdate?.({
      score: s.score,
      lanesCrossed: s.maxRowReached,
      handRaisesUsed: s.handRaisesUsed,
      handActive: s.handRaiseTimer > 0,
      canRaiseHand: s.handRaiseTimer <= 0 && s.handRaiseCooldown <= 0,
      handActiveRatio: Math.max(0, s.handRaiseTimer / HAND_RAISE_DURATION),
      cooldownRatio: Math.max(
        0,
        Math.min(1, 1 - s.handRaiseCooldown / (HAND_RAISE_DURATION + HAND_RAISE_COOLDOWN))
      ),
      mudActive: s.mudTimer > 0,
    });
  };

  // demoMode বদলালে গেম স্টেট রিসেট করা
  useEffect(() => {
    stateRef.current = createInitialGameState(demoMode);
    gameOverFiredRef.current = false;
    syncHudNow();
  }, [demoMode]);

  useImperativeHandle(ref, () => ({
    move(dCol, dRow) {
      if (!isActive || stateRef.current.demoMode) return;
      tryMovePlayer(stateRef.current, dCol, dRow);
      syncHudNow();
    },
    raiseHand() {
      if (!isActive || stateRef.current.demoMode) return;
      triggerHandRaise(stateRef.current);
      syncHudNow();
    },
    restart() {
      stateRef.current = createInitialGameState(false);
      gameOverFiredRef.current = false;
      syncHudNow();
    },
  }));

  // কিবোর্ড কন্ট্রোল
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isActive || stateRef.current.demoMode) return;
      const key = e.key;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Spacebar'].includes(key)) {
        e.preventDefault();
      }
      if (e.repeat) return;

      const state = stateRef.current;
      if (state.status !== 'playing') return;

      if (key === 'ArrowUp' || key === 'w' || key === 'W') {
        tryMovePlayer(state, 0, 1);
      } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
        tryMovePlayer(state, 0, -1);
      } else if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
        tryMovePlayer(state, -1, 0);
      } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
        tryMovePlayer(state, 1, 0);
      } else if (key === ' ' || key === 'e' || key === 'E') {
        triggerHandRaise(state);
      }
      syncHudNow();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive]);

  // ফুল-ভিউপোর্ট রেসপন্সিভ রেন্ডার লুপ
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const handleResize = () => {
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(viewW * dpr);
      canvas.height = Math.floor(viewH * dpr);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    let animationId;
    let lastTime = performance.now();

    const renderLoop = (now) => {
      const dt = now - lastTime;
      lastTime = now;

      const state = stateRef.current;
      updateGameState(state, dt);

      if (!state.demoMode && state.status === 'gameover' && !gameOverFiredRef.current) {
        gameOverFiredRef.current = true;
        const info = { ...state.gameOverInfo };
        setTimeout(() => {
          onGameOver?.(info);
        }, 420);
      }

      // মোবাইলে স্ক্রিন ৬৪০px-এর কম হলে পুরো প্লেয়েবল রাস্তা অটো-ফিট হবে
      const zoomScale = viewW < PLAYABLE_WIDTH ? viewW / PLAYABLE_WIDTH : 1;
      const logicalW = viewW / zoomScale;
      const logicalH = viewH / zoomScale;

      ctx.save();
      ctx.setTransform(dpr * zoomScale, 0, 0, dpr * zoomScale, 0, 0);

      if (state.screenShake > 0.2) {
        const sx = (Math.random() - 0.5) * state.screenShake;
        const sy = (Math.random() - 0.5) * state.screenShake;
        ctx.translate(sx, sy);
      }

      drawDhakaStreet(ctx, state, now, logicalW, logicalH);
      drawPlayerAndEffects(ctx, state, now, logicalW, logicalH);
      ctx.restore();

      if (!state.demoMode && now - lastHudSyncRef.current > 90) {
        lastHudSyncRef.current = now;
        syncHudNow();
      }

      animationId = requestAnimationFrame(renderLoop);
    };

    animationId = requestAnimationFrame(renderLoop);
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [onGameOver]);

  const handleTouchStart = (e) => {
    if (!isActive || stateRef.current.demoMode || e.touches.length === 0) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e) => {
    if (!isActive || stateRef.current.demoMode || !touchStartRef.current || e.changedTouches.length === 0) {
      return;
    }
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (Math.max(absX, absY) < 22) {
      tryMovePlayer(stateRef.current, 0, 1);
    } else if (absX > absY) {
      tryMovePlayer(stateRef.current, dx > 0 ? 1 : -1, 0);
    } else {
      tryMovePlayer(stateRef.current, 0, dy < 0 ? 1 : -1);
    }
    syncHudNow();
  };

  return (
    <canvas
      ref={canvasRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 w-screen h-screen block touch-none z-0"
    />
  );
});

export default GameCanvas;