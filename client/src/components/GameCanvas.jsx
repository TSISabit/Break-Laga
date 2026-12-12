import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { DhakaWorld3D } from '../engine3d/DhakaWorld3D';

const GameCanvas = forwardRef(function GameCanvas(
  {
    demoMode = false,
    isActive = false,
    theme = 'day',
    character = 'student',
    onHudUpdate,
    onGameOver,
  },
  ref
) {
  const mountRef = useRef(null);
  const worldRef = useRef(null);
  const touchStartRef = useRef(null);
  const lastStepTimeRef = useRef(0);
  const callbacksRef = useRef({ onHudUpdate, onGameOver });

  useEffect(() => {
    callbacksRef.current = { onHudUpdate, onGameOver };
  }, [onHudUpdate, onGameOver]);

  useEffect(() => {
    if (!mountRef.current) return;
    const world = new DhakaWorld3D(mountRef.current, {
      onHudUpdate: (data) => callbacksRef.current.onHudUpdate?.(data),
      onGameOver: (info) => callbacksRef.current.onGameOver?.(info),
    });
    worldRef.current = world;
    world.setTheme(theme);
    world.setAvatar(character);
    world.resetGameState(demoMode);

    return () => {
      world.dispose();
      worldRef.current = null;
    };
  }, []);

  useEffect(() => {
    worldRef.current?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    worldRef.current?.setAvatar(character);
  }, [character]);

  useEffect(() => {
    worldRef.current?.resetGameState(demoMode);
  }, [demoMode]);

  useImperativeHandle(ref, () => ({
    move(dCol, dRow) {
      if (!isActive) return;
      worldRef.current?.movePlayer(dCol, dRow);
    },
    raiseHand() {
      if (!isActive) return;
      worldRef.current?.triggerHandRaise();
    },
    togglePause(val) {
      worldRef.current?.setPaused(val);
    },
    restart() {
      worldRef.current?.resetGameState(false);
    },
  }));

  // রাস্তা পার হওয়ার কন্ট্রোল: WASD / Arrow Keys + Space দিয়ে হাত দেখানো
  useEffect(() => {
    const onKeyDown = (e) => {
      if (!isActive || !worldRef.current) return;
      const k = e.key;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Spacebar'].includes(k)) {
        e.preventDefault();
      }

      if (k === ' ' || k === 'e' || k === 'E') {
        if (!e.repeat) worldRef.current.triggerHandRaise();
        return;
      }

      // ধরে রাখলে স্মুথ স্টেপ কুলডাউন (১৬০ms)
      const now = performance.now();
      if (e.repeat && now - lastStepTimeRef.current < 160) return;

      let moved = false;
      if (k === 'ArrowUp' || k === 'w' || k === 'W') moved = worldRef.current.movePlayer(0, 1);
      else if (k === 'ArrowDown' || k === 's' || k === 'S') moved = worldRef.current.movePlayer(0, -1);
      else if (k === 'ArrowLeft' || k === 'a' || k === 'A') moved = worldRef.current.movePlayer(-1, 0);
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') moved = worldRef.current.movePlayer(1, 0);

      if (moved) lastStepTimeRef.current = now;
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isActive]);

  // মোবাইলে ট্যাপ করলে সামনে, সোয়াইপ করলে ডান-বাম-পেছনে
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

    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) {
      worldRef.current?.movePlayer(0, 1);
    } else if (Math.abs(dx) > Math.abs(dy)) {
      worldRef.current?.movePlayer(dx > 0 ? 1 : -1, 0);
    } else {
      worldRef.current?.movePlayer(0, dy < 0 ? 1 : -1);
    }
  };

  return (
    <div
      ref={mountRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 w-screen h-screen z-0 overflow-hidden touch-none"
    />
  );
});

export default GameCanvas;