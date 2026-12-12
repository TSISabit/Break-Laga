import {
  HAND_RAISE_SHOUTS,
  MUD_SPLASH_SHOUTS,
  getDeathQuote,
  getRandomItem,
} from '../data/dhakaData';
import { soundEngine } from '../utils/soundEngine';
import {
  PLAYABLE_COLS,
  TILE_SIZE,
  TRAFFIC_MAX_X,
  TRAFFIC_MIN_X,
  createInitialLanes,
  createLane,
} from './laneGenerator';

export const HAND_RAISE_DURATION = 1700;
export const HAND_RAISE_COOLDOWN = 4000;
export const MUD_SPLATTER_DURATION = 2600;

export function createInitialGameState(demoMode = false) {
  const lanes = createInitialLanes();
  const startCol = Math.floor(PLAYABLE_COLS / 2);

  return {
    demoMode,
    status: 'playing', // 'playing' | 'gameover'
    lanes,
    player: {
      col: startCol,
      row: 0,
      visualCol: startCol,
      visualRow: 0,
      hopTimer: 0,
      facing: 'up',
      alive: true,
      deathType: null,
    },
    cameraRow: demoMode ? 2 : 0,
    maxRowReached: 0,
    bonusPoints: 0,
    score: 0,
    handRaisesUsed: 0,
    vehiclesStoppedCount: 0,
    handRaiseTimer: 0,
    handRaiseCooldown: 0,
    mudTimer: 0,
    mudBlobs: [],
    screenShake: 0,
    floatingTexts: [],
    landmarkBanner: demoMode
      ? null
      : {
          text: '📍 মিরপুর রোড — হাত দেখাও, রাস্তা পার হও!',
          timer: 2300,
        },
    gameOverInfo: null,
  };
}

function addFloatingText(state, text, col, row, color = '#facc15') {
  state.floatingTexts.push({
    id: Math.random().toString(36).slice(2),
    text,
    col,
    row,
    offsetY: 0,
    color,
    life: 1400,
    maxLife: 1400,
  });
}

function generateMudBlobs() {
  // নরমালাইজড (0..1) কোঅর্ডিনেট, যাতে যেকোনো স্ক্রিন সাইজে ঠিকমতো ছিটকে পড়ে
  const blobs = [];
  for (let i = 0; i < 16; i++) {
    blobs.push({
      nx: 0.08 + Math.random() * 0.84,
      ny: 0.1 + Math.random() * 0.8,
      radius: 22 + Math.random() * 44,
      opacity: 0.72 + Math.random() * 0.24,
    });
  }
  return blobs;
}

function ensureLanesAround(state, centerRow) {
  let highestRow = -Infinity;
  for (const k of state.lanes.keys()) {
    if (k > highestRow) highestRow = k;
  }

  for (let r = highestRow + 1; r <= Math.ceil(centerRow) + 26; r++) {
    state.lanes.set(r, createLane(r));
  }

  const pruneBelow = Math.floor(centerRow) - 9;
  for (const key of state.lanes.keys()) {
    if (key < pruneBelow) {
      state.lanes.delete(key);
    }
  }
}

function triggerDeath(state, killerLabel, killerCategory, deathType = 'vehicle') {
  if (state.status === 'gameover' || state.demoMode) return;

  state.status = 'gameover';
  state.player.alive = false;
  state.player.deathType = deathType;
  state.screenShake = 18;

  if (deathType === 'manhole') {
    soundEngine.playManholeFall();
  } else {
    soundEngine.playCrash();
  }

  state.gameOverInfo = {
    score: state.score,
    lanesCrossed: state.maxRowReached,
    handRaisesUsed: state.handRaisesUsed,
    killedBy: killerLabel,
    killerCategory,
    quote: getDeathQuote(killerCategory),
  };
}

export function triggerHandRaise(state) {
  if (state.demoMode || state.status !== 'playing') return false;
  if (state.handRaiseTimer > 0 || state.handRaiseCooldown > 0) return false;

  state.handRaiseTimer = HAND_RAISE_DURATION;
  state.handRaiseCooldown = HAND_RAISE_DURATION + HAND_RAISE_COOLDOWN;
  state.handRaisesUsed += 1;

  soundEngine.playHandRaise();
  addFloatingText(
    state,
    getRandomItem(HAND_RAISE_SHOUTS),
    state.player.visualCol,
    state.player.row + 0.65,
    '#fde047'
  );

  let stoppedAny = false;
  let ignoredByWildVehicle = false;

  for (let r = state.player.row - 1; r <= state.player.row + 2; r++) {
    const lane = state.lanes.get(r);
    if (!lane || lane.type !== 'road') continue;

    for (const v of lane.vehicles) {
      if (v.x + v.width < -120 || v.x > PLAYABLE_COLS * TILE_SIZE + 120) continue;
      if (v.obeysHand) {
        stoppedAny = true;
        state.vehiclesStoppedCount += 1;
        state.bonusPoints += 5;
      } else {
        ignoredByWildVehicle = true;
      }
    }
  }

  if (stoppedAny) {
    soundEngine.playRickshawBell();
    state.score = state.maxRowReached * 10 + state.bonusPoints;
  }
  if (ignoredByWildVehicle) {
    soundEngine.playBusHorn();
    addFloatingText(
      state,
      'ব্রেক নাই মামা! 📣',
      state.player.visualCol,
      state.player.row + 1.45,
      '#fb7185'
    );
  }

  return true;
}

export function tryMovePlayer(state, dCol, dRow) {
  if (state.demoMode || state.status !== 'playing') return false;

  const targetCol = state.player.col + dCol;
  const targetRow = state.player.row + dRow;

  if (targetCol < 0 || targetCol >= PLAYABLE_COLS) return false;
  const minAllowedRow = Math.max(0, state.maxRowReached - 3);
  if (targetRow < minAllowedRow) return false;

  const targetLane = state.lanes.get(targetRow);
  if (!targetLane) return false;

  const blockedByProp = targetLane.props.some((p) => p.col === targetCol);
  if (blockedByProp) {
    state.screenShake = 3.5;
    return false;
  }

  state.player.col = targetCol;
  state.player.row = targetRow;
  state.player.hopTimer = 140;

  if (dRow > 0) state.player.facing = 'up';
  else if (dRow < 0) state.player.facing = 'down';
  else if (dCol < 0) state.player.facing = 'left';
  else if (dCol > 0) state.player.facing = 'right';

  soundEngine.playStep();

  if (targetRow > state.maxRowReached) {
    state.maxRowReached = targetRow;
    state.score = state.maxRowReached * 10 + state.bonusPoints;

    ensureLanesAround(state, targetRow);

    if (targetLane.landmark) {
      soundEngine.playMilestone();
      state.landmarkBanner = {
        text: `📍 ${targetLane.landmark}`,
        timer: 2600,
      };
    }
  }

  if (targetLane.manholes.includes(targetCol)) {
    state.player.visualCol = targetCol;
    state.player.visualRow = targetRow;
    triggerDeath(state, 'খোলা ম্যানহোল', 'manhole', 'manhole');
    return true;
  }

  return true;
}

export function updateGameState(state, dtMs) {
  const dt = Math.min(dtMs, 48);
  const dtFactor = dt / 16.67;

  if (state.screenShake > 0) {
    state.screenShake = Math.max(0, state.screenShake - dt * 0.045);
  }
  if (state.handRaiseTimer > 0) {
    state.handRaiseTimer = Math.max(0, state.handRaiseTimer - dt);
  }
  if (state.handRaiseCooldown > 0) {
    state.handRaiseCooldown = Math.max(0, state.handRaiseCooldown - dt);
  }
  if (state.mudTimer > 0) {
    state.mudTimer = Math.max(0, state.mudTimer - dt);
  }
  if (state.landmarkBanner && state.landmarkBanner.timer > 0) {
    state.landmarkBanner.timer = Math.max(0, state.landmarkBanner.timer - dt);
  }

  state.floatingTexts = state.floatingTexts.filter((ft) => {
    ft.life -= dt;
    ft.offsetY += dt * 0.036;
    return ft.life > 0;
  });

  if (state.demoMode) {
    // স্টার্ট স্ক্রিনের পেছনে লাইভ ঢাকার রাস্তা আস্তে আস্তে স্ক্রল হবে!
    state.cameraRow += 0.011 * dtFactor;
    ensureLanesAround(state, state.cameraRow);
  } else {
    state.player.visualCol +=
      (state.player.col - state.player.visualCol) * Math.min(1, 0.34 * dtFactor);
    state.player.visualRow +=
      (state.player.row - state.player.visualRow) * Math.min(1, 0.34 * dtFactor);

    if (state.player.hopTimer > 0) {
      state.player.hopTimer = Math.max(0, state.player.hopTimer - dt);
    }

    const desiredCameraRow = Math.max(0, state.player.visualRow - 1.4);
    state.cameraRow += (desiredCameraRow - state.cameraRow) * Math.min(1, 0.14 * dtFactor);
  }

  const isHandActive = !state.demoMode && state.handRaiseTimer > 0;
  const playerRelX = (state.player.visualCol + 0.5) * TILE_SIZE;

  for (const lane of state.lanes.values()) {
    if (lane.type !== 'road') continue;

    for (const puddle of lane.puddles) {
      if (puddle.cooldown > 0) puddle.cooldown = Math.max(0, puddle.cooldown - dt);
    }

    const nearPlayer = !state.demoMode && Math.abs(lane.row - state.player.row) <= 2;

    for (const v of lane.vehicles) {
      if (isHandActive && nearPlayer && v.obeysHand) {
        v.isBraking = true;
        v.currentSpeed += (0 - v.currentSpeed) * Math.min(1, 0.28 * dtFactor);
      } else {
        v.isBraking = false;
        const targetSpeed =
          !v.obeysHand && isHandActive && nearPlayer ? v.baseSpeed * 1.14 : v.baseSpeed;
        v.currentSpeed += (targetSpeed - v.currentSpeed) * Math.min(1, 0.14 * dtFactor);
      }

      v.x += v.currentSpeed * v.direction * dtFactor;

      if (v.direction === 1 && v.x > TRAFFIC_MAX_X) {
        v.x = TRAFFIC_MIN_X - v.width;
      } else if (v.direction === -1 && v.x + v.width < TRAFFIC_MIN_X) {
        v.x = TRAFFIC_MAX_X;
      }

      if (state.demoMode || state.status !== 'playing') continue;

      if (
        v.canSplashMud &&
        v.currentSpeed > 2.1 &&
        Math.abs(lane.row - state.player.row) <= 1
      ) {
        for (const puddle of lane.puddles) {
          if (puddle.cooldown > 0) continue;
          const overlapsPuddle = v.x < puddle.x + puddle.width && v.x + v.width > puddle.x;
          const playerNearPuddle = Math.abs(playerRelX - (puddle.x + puddle.width / 2)) < 98;

          if (overlapsPuddle && playerNearPuddle) {
            puddle.cooldown = 3200;
            state.mudTimer = MUD_SPLATTER_DURATION;
            state.mudBlobs = generateMudBlobs();
            state.screenShake = 5;
            soundEngine.playMudSplash();
            addFloatingText(
              state,
              getRandomItem(MUD_SPLASH_SHOUTS),
              state.player.visualCol,
              state.player.row + 0.95,
              '#fbbf24'
            );
          }
        }
      }

      if (Math.abs(lane.row - state.player.visualRow) < 0.42) {
        const playerLeft = playerRelX - 14;
        const playerRight = playerRelX + 14;
        const vehicleLeft = v.x + 5;
        const vehicleRight = v.x + v.width - 5;

        if (playerRight > vehicleLeft && playerLeft < vehicleRight) {
          triggerDeath(state, v.label, v.type, 'vehicle');
          return;
        }
      }
    }
  }
}