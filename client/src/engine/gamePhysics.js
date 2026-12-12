import {
  HAND_RAISE_SHOUTS,
  MUD_SPLASH_SHOUTS,
  getDeathQuote,
  getRandomItem,
} from '../data/dhakaData';
import { soundEngine } from '../utils/soundEngine';
import {
  CANVAS_WIDTH,
  COLS,
  TILE_SIZE,
  createInitialLanes,
  createLane,
} from './laneGenerator';

export const HAND_RAISE_DURATION = 1650; // ১.৬৫ সেকেন্ড হাত তুলে রাখবে
export const HAND_RAISE_COOLDOWN = 4200; // ৪.২ সেকেন্ড পর আবার হাত দেখানো যাবে
export const MUD_SPLATTER_DURATION = 2600; // ২.৬ সেকেন্ড স্ক্রিনে কাদা লেগে থাকবে

export function createInitialGameState() {
  const lanes = createInitialLanes();

  return {
    status: 'playing', // 'playing' | 'gameover'
    lanes,
    player: {
      col: Math.floor(COLS / 2),
      row: 0,
      visualX: Math.floor(COLS / 2) * TILE_SIZE + TILE_SIZE / 2,
      visualRow: 0,
      hopTimer: 0,
      facing: 'up',
      alive: true,
      deathType: null, // 'vehicle' | 'manhole'
    },
    cameraRow: 0,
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
    landmarkBanner: {
      text: 'মিরপুর রোড — রাস্তা পার হও!',
      timer: 2200,
    },
    gameOverInfo: null,
  };
}

function addFloatingText(state, text, x, row, color = '#facc15') {
  state.floatingTexts.push({
    id: Math.random().toString(36).slice(2),
    text,
    x,
    row,
    offsetY: 0,
    color,
    life: 1350,
    maxLife: 1350,
  });
}

function generateMudBlobs() {
  const blobs = [];
  for (let i = 0; i < 14; i++) {
    blobs.push({
      x: 40 + Math.random() * (CANVAS_WIDTH - 80),
      y: 70 + Math.random() * 520,
      radius: 18 + Math.random() * 34,
      opacity: 0.72 + Math.random() * 0.23,
    });
  }
  return blobs;
}

function triggerDeath(state, killerLabel, killerCategory, deathType = 'vehicle') {
  if (state.status === 'gameover') return;

  state.status = 'gameover';
  state.player.alive = false;
  state.player.deathType = deathType;
  state.screenShake = 16;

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
  if (state.status !== 'playing') return false;
  if (state.handRaiseTimer > 0 || state.handRaiseCooldown > 0) return false;

  state.handRaiseTimer = HAND_RAISE_DURATION;
  state.handRaiseCooldown = HAND_RAISE_DURATION + HAND_RAISE_COOLDOWN;
  state.handRaisesUsed += 1;

  soundEngine.playHandRaise();
  addFloatingText(
    state,
    getRandomItem(HAND_RAISE_SHOUTS),
    state.player.visualX,
    state.player.row + 0.6,
    '#fde047'
  );

  // আশপাশের যেসব গাড়ি হাত দেখে থামবে, তাদের জন্য বোনাস + বেল/হর্ন ফিডব্যাক
  let stoppedAny = false;
  let ignoredByWildVehicle = false;

  for (let r = state.player.row - 1; r <= state.player.row + 2; r++) {
    const lane = state.lanes.get(r);
    if (!lane || lane.type !== 'road') continue;

    for (const v of lane.vehicles) {
      if (v.x + v.width < -20 || v.x > CANVAS_WIDTH + 20) continue;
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
      Math.min(Math.max(state.player.visualX, 90), CANVAS_WIDTH - 90),
      state.player.row + 1.35,
      '#fb7185'
    );
  }

  return true;
}

export function tryMovePlayer(state, dCol, dRow) {
  if (state.status !== 'playing') return false;

  const targetCol = state.player.col + dCol;
  const targetRow = state.player.row + dRow;

  if (targetCol < 0 || targetCol >= COLS) return false;
  const minAllowedRow = Math.max(0, state.maxRowReached - 3);
  if (targetRow < minAllowedRow) return false;

  const targetLane = state.lanes.get(targetRow);
  if (!targetLane) return false;

  // ফুটপাতের চায়ের দোকান বা গাছের ভেতর দিয়ে যাওয়া যাবে না
  const blockedByProp = targetLane.props.some((p) => p.col === targetCol);
  if (blockedByProp) {
    state.screenShake = 3;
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

  // নতুন লেন পার হলে স্কোর ও ল্যান্ডমার্ক আপডেট
  if (targetRow > state.maxRowReached) {
    state.maxRowReached = targetRow;
    state.score = state.maxRowReached * 10 + state.bonusPoints;

    // সামনে নতুন লেন জেনারেট করো
    const highestRow = Math.max(...state.lanes.keys());
    for (let r = highestRow + 1; r <= targetRow + 18; r++) {
      state.lanes.set(r, createLane(r));
    }

    // পেছনের পুরোনো লেন মেমোরি থেকে পরিষ্কার করো
    for (const key of state.lanes.keys()) {
      if (key < state.maxRowReached - 8) {
        state.lanes.delete(key);
      }
    }

    if (targetLane.landmark) {
      soundEngine.playMilestone();
      state.landmarkBanner = {
        text: `📍 ${targetLane.landmark}`,
        timer: 2600,
      };
    }
  }

  // খোলা ম্যানহোলে পা দিয়েছে কি না চেক!
  if (targetLane.manholes.includes(targetCol)) {
    state.player.visualX = targetCol * TILE_SIZE + TILE_SIZE / 2;
    state.player.visualRow = targetRow;
    triggerDeath(state, 'খোলা ম্যানহোল', 'manhole', 'manhole');
    return true;
  }

  return true;
}

export function updateGameState(state, dtMs) {
  // dt ক্ল্যাম্প করা হচ্ছে যেন ট্যাব সুইচ করলে গাড়ি টেলিপোর্ট না হয়
  const dt = Math.min(dtMs, 48);
  const dtFactor = dt / 16.67;

  // স্ক্রিন শেক ও টাইমার কমানো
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

  // ফ্লোটিং টেক্সট অ্যানিমেশন
  state.floatingTexts = state.floatingTexts.filter((ft) => {
    ft.life -= dt;
    ft.offsetY += dt * 0.035;
    return ft.life > 0;
  });

  // প্লেয়ার ও ক্যামেরার স্মুথ মুভমেন্ট
  const targetX = state.player.col * TILE_SIZE + TILE_SIZE / 2;
  state.player.visualX += (targetX - state.player.visualX) * Math.min(1, 0.34 * dtFactor);
  state.player.visualRow += (state.player.row - state.player.visualRow) * Math.min(1, 0.34 * dtFactor);

  if (state.player.hopTimer > 0) {
    state.player.hopTimer = Math.max(0, state.player.hopTimer - dt);
  }

  const desiredCameraRow = Math.max(0, state.player.visualRow - 1.2);
  state.cameraRow += (desiredCameraRow - state.cameraRow) * Math.min(1, 0.14 * dtFactor);

  const isHandActive = state.handRaiseTimer > 0;

  // সব গাড়ি আপডেট ও কলিশন চেক
  for (const lane of state.lanes.values()) {
    if (lane.type !== 'road') continue;

    // কাদা-পানির কুলডাউন কমানো
    for (const puddle of lane.puddles) {
      if (puddle.cooldown > 0) puddle.cooldown = Math.max(0, puddle.cooldown - dt);
    }

    const nearPlayer = Math.abs(lane.row - state.player.row) <= 2;

    for (const v of lane.vehicles) {
      if (v.honkedRecently > 0) v.honkedRecently = Math.max(0, v.honkedRecently - dt);

      // হাত দেখানোর পাওয়ার: রিকশা/সিএনজি/কার থেমে যাবে, বাস/লেগুনা/উল্টো বাইক পাত্তা দেবে না!
      if (isHandActive && nearPlayer && v.obeysHand) {
        v.isBraking = true;
        v.currentSpeed += (0 - v.currentSpeed) * Math.min(1, 0.28 * dtFactor);
      } else {
        v.isBraking = false;
        const targetSpeed = !v.obeysHand && isHandActive && nearPlayer ? v.baseSpeed * 1.12 : v.baseSpeed;
        v.currentSpeed += (targetSpeed - v.currentSpeed) * Math.min(1, 0.14 * dtFactor);
      }

      v.x += v.currentSpeed * v.direction * dtFactor;

      // স্ক্রিনের বাইরে গেলে অন্য পাশ থেকে র‍্যাপ-অ্যারাউন্ড
      if (v.direction === 1 && v.x > CANVAS_WIDTH + 170) {
        v.x = -v.width - 110;
      } else if (v.direction === -1 && v.x + v.width < -170) {
        v.x = CANVAS_WIDTH + 110;
      }

      if (state.status !== 'playing') continue;

      // কাদা-পানি ছিটার লজিক: বড় গাড়ি জোরে কাদা-পানির ওপর দিয়ে গেলে প্লেয়ারের স্ক্রিনে কাদা ছিটবে!
      if (
        v.canSplashMud &&
        v.currentSpeed > 2.1 &&
        Math.abs(lane.row - state.player.row) <= 1
      ) {
        for (const puddle of lane.puddles) {
          if (puddle.cooldown > 0) continue;
          const overlapsPuddle = v.x < puddle.x + puddle.width && v.x + v.width > puddle.x;
          const playerNearPuddle = Math.abs(state.player.visualX - (puddle.x + puddle.width / 2)) < 95;

          if (overlapsPuddle && playerNearPuddle) {
            puddle.cooldown = 3200;
            state.mudTimer = MUD_SPLATTER_DURATION;
            state.mudBlobs = generateMudBlobs();
            state.screenShake = 5;
            soundEngine.playMudSplash();
            addFloatingText(
              state,
              getRandomItem(MUD_SPLASH_SHOUTS),
              Math.min(Math.max(state.player.visualX, 110), CANVAS_WIDTH - 110),
              state.player.row + 0.9,
              '#d97706'
            );
          }
        }
      }

      // কলিশন চেক (একটু ফেয়ার হিটবক্স দিয়ে)
      if (Math.abs(lane.row - state.player.visualRow) < 0.42) {
        const playerLeft = state.player.visualX - 13;
        const playerRight = state.player.visualX + 13;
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