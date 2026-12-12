import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { DhakaWorld3D } from '../engine3d/DhakaWorld3D';

const GameCanvas = forwardRef(function GameCanvas(
  {
    demoMode = false,
    isActive = false,
    theme = 'day',
    character = 'rickshaw',
    onHudUpdate,
    onGameOver,
  },
  ref
) {
  const mountRef = useRef(null);
  const worldRef = useRef(null);
  const callbacksRef = useRef({ onHudUpdate, onGameOver });

  useEffect(() => {
    callbacksRef.current = { onHudUpdate, onGameOver };
  }, [onHudUpdate, onGameOver]);

  // Three.js 3D ওয়ার্ল্ড মাউন্ট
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
    setSteer(dir) {
      worldRef.current?.setTouchSteer(dir);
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

  // স্মুথ কিবোর্ড কন্ট্রোল (WASD / Arrow + Space)
  useEffect(() => {
    const down = (e) => {
      if (!isActive || !worldRef.current) return;
      const k = e.key;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Spacebar'].includes(k)) {
        e.preventDefault();
      }
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') worldRef.current.setKey('left', true);
      if (k === 'ArrowRight' || k === 'd' || k === 'D') worldRef.current.setKey('right', true);
      if (k === 'ArrowUp' || k === 'w' || k === 'W') worldRef.current.setKey('up', true);
      if (k === 'ArrowDown' || k === 's' || k === 'S') worldRef.current.setKey('down', true);
      if ((k === ' ' || k === 'e' || k === 'E') && !e.repeat) {
        worldRef.current.triggerHandRaise();
      }
    };

    const up = (e) => {
      if (!worldRef.current) return;
      const k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') worldRef.current.setKey('left', false);
      if (k === 'ArrowRight' || k === 'd' || k === 'D') worldRef.current.setKey('right', false);
      if (k === 'ArrowUp' || k === 'w' || k === 'W') worldRef.current.setKey('up', false);
      if (k === 'ArrowDown' || k === 's' || k === 'S') worldRef.current.setKey('down', false);
    };

    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [isActive]);

  return <div ref={mountRef} className="fixed inset-0 w-screen h-screen z-0 overflow-hidden" />;
});

export default GameCanvas;