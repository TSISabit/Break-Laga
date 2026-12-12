import {
  HAND_RAISE_SHOUTS,
  MUD_SPLASH_SHOUTS,
  getDeathQuote,
  getRandomItem,
} from '../data/dhakaData';
import { soundEngine } from '../utils/soundEngine';
import {
  LANE_HEIGHT,
  PLAYABLE_COLS,
  PLAYABLE_WIDTH,
  TILE_SIZE,
  TRAFFIC_MAX_X,
  TRAFFIC_MIN_X,
  createInitialLanes,
  createLane,
} from './laneGenerator';
import { rowToScreenY } from './streetRenderer';

export const HAND_RAISE_DURATION = 1700;
export const HAND_RAISE_COOLDOWN = 4000;
export const MUD_SPLATTER_DURATION = 2600;

const POKE_SHOUTS = {
  bus: ['ওস্তাদ চাপাইয়া দেন!', 'সাইড দে মিয়া! 📣', 'ব্রেক নাই মামা!'],
  leguna: ['মামা ডাইনে প্লাস্টিক!', 'ভাড়া ২০ টাকা!', 'উড়ায় নিয়া যামু!'],
  rickshaw: ['টুং-টাং! সাইড দেন মামা', 'যাইবেন কই? ৫০ টাকা!', 'রাস্তা খালি কর!'],
  cng: ['মিটারে যামু না ভাই!', 'কন্ট্রাক্ট ৩০০ টাকা!', 'হর্ন শোনেন না?'],
  car: ['হর্ন বাজাচ্ছি তো!', 'এসি গাড়ি ভাই, সরেন!'],
  wrongBike: ['রং সাইড আমার অধিকার!', 'ফুটপাত দিয়া যামু!'],
};

export function createInitialGameState(demoMode = false, character = 'student') {
  const lanes = createInitialLanes();
  const startCol = Math.floor(PLAYABLE_COLS / 2);

  return {
    demoMode,
    character,
    status: 'playing',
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
    nearMissCount: 0,
    handRaiseTimer: 0,
    handRaiseCooldown: 0,
    mudTimer: 0,
    mudBlobs: [],
    screenShake: 0,
    floatingTexts: [],
    clickRipples: [],
    landmarkBanner: demoMode
      ? null
      : {
          text: '📍 মিরপুর রোড — রাস্তায় নেমে গেছ!',
          timer: 2000,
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
  const blobs = [];
  for (let i = 0; i < 14; i++) {
    blobs.push({
      nx: 0.08 + Math.random() * 0.84,
      ny: 0.1 + Math.random() * 0.8,
      radius: 22 + Math.random() * 40,
      opacity: 0.72 + Math.random() * 0.22,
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

// স্টার্ট স্ক্রিনে যেকোনো গাড়িতে ক্লিক করলে হর্ন বাজবে ও ঢাকাইয়া ডায়ালগ আসবে!
export function pokeStreetAt(state, lx, ly, viewWidth, viewHeight) {
  const playLeft = Math.floor((viewWidth - PLAYABLE_WIDTH) / 2);

  state.clickRipples.push({
    x: lx,
    y: ly,
    life: 420,
    maxLife: 420,
  });

  for (const lane of state.lanes.values()) {
    if (lane.type !== 'road') continue;
    const laneY = rowToScreenY(lane.row, state.cameraRow, viewHeight);
    if (ly < laneY - 6 || ly > laneY + LANE_HEIGHT + 6) continue;

    for (const v of lane.vehicles) {
      const vx = playLeft + v.x;
      const vy = laneY + (LANE_HEIGHT - v.height) / 2;

      if (lx >= vx - 8 && lx <= vx + v.width + 8 && ly >= vy - 10 && ly <= vy + v.height + 10) {
        v.bounceTimer = 260;
        if (v.type === 'rickshaw') soundEngine.playRickshawBell();
        else soundEngine.playBusHorn();

        const shout = getRandomItem(POKE_SHOUTS[v.type] || POKE_SHOUTS.bus);
        const col = (v.x + v.width / 2) / TILE_SIZE - 0.5;
        addFloatingText(state, shout, col, lane.row + 0.55, '#fde047');
        return true;
      }
    }
  }

  soundEngine.playRickshawBell();
  return false;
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
        timer: 2500,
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

  if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - dt * 0.045);
  if (state.handRaiseTimer > 0) state.handRaiseTimer = Math.max(0, state.handRaiseTimer - dt);
  if (state.handRaiseCooldown > 0) {
    state.handRaiseCooldown = Math.max(0, state.handRaiseCooldown - dt);
  }
  if (state.mudTimer > 0) state.mudTimer = Math.max(0, state.mudTimer - dt);
  if (state.landmarkBanner && state.landmarkBanner.timer > 0) {
    state.landmarkBanner.timer = Math.max(0, state.landmarkBanner.timer - dt);
  }

  state.floatingTexts = state.floatingTexts.filter((ft) => {
    ft.life -= dt;
    ft.offsetY += dt * 0.038;
    return ft.life > 0;
  });

  state.clickRipples = state.clickRipples.filter((rp) => {
    rp.life -= dt;
    return rp.life > 0;
  });

  if (state.demoMode) {
    state.cameraRow += 0.01 * dtFactor;
    ensureLanesAround(state, state.cameraRow);
  } else {
    state.player.visualCol +=
      (state.player.col - state.player.visualCol) * Math.min(1, 0.34 * dtFactor);
    state.player.visualRow +=
      (state.player.row - state.player.visualRow) * Math.min(1, 0.34 * dtFactor);

    if (state.player.hopTimer > 0) {
      state.player.hopTimer = Math.max(0, state.player.hopTimer - dt);
    }

    const desiredCameraRow = Math.max(0, state.player.visualRow - 1.5);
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
      if (v.bounceTimer > 0) v.bounceTimer = Math.max(0, v.bounceTimer - dt);
      if (v.nearMissCooldown > 0) v.nearMissCooldown = Math.max(0, v.nearMissCooldown - dt);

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

      // কাদা-পানি ছিটা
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

      // কলিশন ও নিয়ার-মিস বোনাস চেক
      if (Math.abs(lane.row - state.player.visualRow) < 0.42) {
        const playerLeft = playerRelX - 14;
        const playerRight = playerRelX + 14;
        const vehicleLeft = v.x + 5;
        const vehicleRight = v.x + v.width - 5;

        if (playerRight > vehicleLeft && playerLeft < vehicleRight) {
          triggerDeath(state, v.label, v.type, 'vehicle');
          return;
        }

        // গাড়ির একদম গা ঘেঁষে বেঁচে গেলে "একটুর জন্য! +15" বোনাস!
        const gap = Math.min(Math.abs(playerLeft - vehicleRight), Math.abs(vehicleLeft - playerRight));
        if (gap > 0 && gap < 22 && v.currentSpeed > 2.4 && !(v.nearMissCooldown > 0)) {
          v.nearMissCooldown = 2200;
          state.nearMissCount += 1;
          state.bonusPoints += 15;
          state.score = state.maxRowReached * 10 + state.bonusPoints;
          soundEngine.playMilestone();
          addFloatingText(
            state,
            '⚡ একটুর জন্য! +15',
            state.player.visualCol,
            state.player.row + 0.9,
            '#38bdf8'
          );
        }
      }
    }
  }
}