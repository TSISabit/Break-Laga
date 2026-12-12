import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { CANVAS_HEIGHT, CANVAS_WIDTH } from '../engine/laneGenerator';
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
  { isActive, onHudUpdate, onGameOver },
  ref
) {
  const canvasRef = useRef(null);
  const stateRef = useRef(createInitialGameState());
  const gameOverFiredRef = useRef(false);
  const lastHudSyncRef = useRef(0);
  const touchStartRef = useRef(null);

  const syncHudNow = () => {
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

  useImperativeHandle(ref, () => ({
    move(dCol, dRow) {
      if (!isActive) return;
      tryMovePlayer(stateRef.current, dCol, dRow);
      syncHudNow();
    },
    raiseHand() {
      if (!isActive) return;
      triggerHandRaise(stateRef.current);
      syncHudNow();
    },
    restart() {
      stateRef.current = createInitialGameState();
      gameOverFiredRef.current = false;
      syncHudNow();
    },
  }));

  // কিবোর্ড কন্ট্রোল (Arrow / WASD + Space/E দিয়ে হাত দেখানো)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isActive) return;

      const key = e.key;
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Spacebar'].includes(key)
      ) {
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

  // মেইন 60 FPS গেম লুপ
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationId;
    let lastTime = performance.now();
    syncHudNow();

    const renderLoop = (now) => {
      const dt = now - lastTime;
      lastTime = now;

      const state = stateRef.current;
      updateGameState(state, dt);

      // গেম ওভার হলে ৪২০ms পর মডাল ট্রিগার (যাতে ধাক্কা খাওয়ার অ্যানিমেশন দেখা যায়)
      if (state.status === 'gameover' && !gameOverFiredRef.current) {
        gameOverFiredRef.current = true;
        const info = { ...state.gameOverInfo };
        setTimeout(() => {
          onGameOver?.(info);
        }, 420);
      }

      // ক্যানভাস আঁকা + স্ক্রিন শেক
      ctx.save();
      if (state.screenShake > 0.2) {
        const sx = (Math.random() - 0.5) * state.screenShake;
        const sy = (Math.random() - 0.5) * state.screenShake;
        ctx.translate(sx, sy);
      }

      drawDhakaStreet(ctx, state, now);
      drawPlayerAndEffects(ctx, state, now);
      ctx.restore();

      // প্রতি ৯০ms পরপর HUD স্টেট আপডেট
      if (now - lastHudSyncRef.current > 90) {
        lastHudSyncRef.current = now;
        syncHudNow();
      }

      animationId = requestAnimationFrame(renderLoop);
    };

    animationId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animationId);
  }, [onGameOver]);

  // মোবাইল সোয়াইপ ও ট্যাপ কন্ট্রোল (ট্যাপ করলে সামনে যাবে)
  const handleTouchStart = (e) => {
    if (!isActive || e.touches.length === 0) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e) => {
    if (!isActive || !touchStartRef.current || e.changedTouches.length === 0) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (Math.max(absX, absY) < 22) {
      // হালকা ট্যাপ = ১ কদম সামনে
      tryMovePlayer(stateRef.current, 0, 1);
    } else if (absX > absY) {
      tryMovePlayer(stateRef.current, dx > 0 ? 1 : -1, 0);
    } else {
      tryMovePlayer(stateRef.current, 0, dy < 0 ? 1 : -1);
    }
    syncHudNow();
  };

  return (
    <div className="relative w-full max-w-[480px] mx-auto rounded-2xl overflow-hidden border-4 border-yellow-400 dhaka-signboard bg-[#1f2328]">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="block w-full h-auto touch-none cursor-pointer"
      />
    </div>
  );
});

export default GameCanvas;