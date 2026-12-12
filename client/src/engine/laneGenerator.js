import { BUS_NAMES, DHAKA_LANDMARKS, VEHICLE_CONFIG, getRandomItem } from '../data/dhakaData';

export const CANVAS_WIDTH = 480;
export const CANVAS_HEIGHT = 680;
export const COLS = 8;
export const TILE_SIZE = CANVAS_WIDTH / COLS; // 60px
export const LANE_HEIGHT = 60;

// প্রতিটি রোড লেনের ধরন — যেন এক লেনে গাড়ি আরেক গাড়ির ভেতর ঢুকে না যায়
const LANE_PROFILES = [
  { id: 'rickshaw', types: ['rickshaw', 'cng'], count: [2, 3], gap: 150 },
  { id: 'car', types: ['car', 'cng'], count: [2, 3], gap: 175 },
  { id: 'leguna', types: ['leguna'], count: [2, 2], gap: 220 },
  { id: 'bus', types: ['bus'], count: [1, 2], gap: 270 },
  { id: 'wrongBike', types: ['wrongBike'], count: [2, 3], gap: 180 },
];

function pickLaneProfile(row) {
  if (row <= 4) {
    // শুরুতে সহজ রিকশা ও গাড়ির লেন
    return Math.random() < 0.65 ? LANE_PROFILES[0] : LANE_PROFILES[1];
  }

  const r = Math.random();
  if (row <= 12) {
    if (r < 0.32) return LANE_PROFILES[0];
    if (r < 0.58) return LANE_PROFILES[1];
    if (r < 0.78) return LANE_PROFILES[2];
    if (r < 0.92) return LANE_PROFILES[3];
    return LANE_PROFILES[4];
  }

  // ১২ লেনের পর ঢাকার আসল জ্যাম-চাওস শুরু!
  if (r < 0.22) return LANE_PROFILES[0];
  if (r < 0.42) return LANE_PROFILES[1];
  if (r < 0.64) return LANE_PROFILES[2];
  if (r < 0.84) return LANE_PROFILES[3];
  return LANE_PROFILES[4];
}

function createVehiclesForLane(profile, row, direction) {
  const difficultyBoost = Math.min(row * 0.035, 2.2);
  const [minCount, maxCount] = profile.count;
  const count = minCount + Math.floor(Math.random() * (maxCount - minCount + 1));

  // লেনের সবার বেস স্পিড একই রাখা হচ্ছে যাতে ধাক্কা না লাগে
  const sampleCfg = VEHICLE_CONFIG[profile.types[0]];
  const baseSpeed =
    sampleCfg.minSpeed +
    Math.random() * (sampleCfg.maxSpeed - sampleCfg.minSpeed) +
    difficultyBoost;

  const totalSpan = CANVAS_WIDTH + 260;
  const slotSize = totalSpan / count;
  const vehicles = [];

  for (let i = 0; i < count; i++) {
    const typeKey = getRandomItem(profile.types);
    const cfg = VEHICLE_CONFIG[typeKey];
    const jitter = Math.random() * Math.max(10, slotSize - cfg.width - 75);
    const startX = -130 + i * slotSize + jitter;

    vehicles.push({
      id: `${row}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      type: typeKey,
      label: typeKey === 'bus' ? getRandomItem(BUS_NAMES) : cfg.label,
      x: startX,
      width: cfg.width,
      height: cfg.height,
      baseSpeed,
      currentSpeed: baseSpeed,
      direction,
      obeysHand: cfg.obeysHand,
      canSplashMud: cfg.canSplashMud,
      color: getRandomItem(cfg.colors),
      isBraking: false,
      honkedRecently: 0,
    });
  }

  return vehicles;
}

export function createLane(row) {
  // নিচের স্টার্টিং এরিয়া সম্পূর্ণ নিরাপদ ফুটপাত
  if (row <= 0) {
    return {
      row,
      type: 'safe',
      profileId: 'safe',
      direction: 1,
      vehicles: [],
      manholes: [],
      puddles: [],
      props: row === -1 ? [{ col: 0, kind: 'teaStall' }, { col: 7, kind: 'tree' }] : [],
      hasZebra: false,
      landmark: row === 0 ? 'যাত্রা শুরু — মিরপুর রোড' : null,
    };
  }

  // প্রতি ৫–৭ লেন পরপর ঢাকার হলুদ-কালো ডিভাইডার / ফুটপাত আইল্যান্ড
  const isLandmarkRow = row > 0 && row % 15 === 0;
  const isSafeDivider = isLandmarkRow || row % 6 === 0;

  if (isSafeDivider) {
    const props = [];
    const manholes = [];
    const usedCols = new Set();

    // ফুটপাতে চা দোকান, গাছ বা ল্যাম্পপোস্ট (অন্তত ৫টা ঘর ফাঁকা থাকবে)
    const propCount = 1 + Math.floor(Math.random() * 2);
    for (let i = 0; i < propCount; i++) {
      const col = Math.floor(Math.random() * COLS);
      if (!usedCols.has(col)) {
        usedCols.add(col);
        const kinds = ['tree', 'teaStall', 'lamp'];
        props.push({ col, kind: getRandomItem(kinds) });
      }
    }

    // রো ৫-এর পর মাঝেমধ্যে ফুটপাতেও খোলা ম্যানহোল!
    if (row >= 6 && Math.random() < 0.45) {
      for (let attempt = 0; attempt < 6; attempt++) {
        const col = Math.floor(Math.random() * COLS);
        if (!usedCols.has(col)) {
          usedCols.add(col);
          manholes.push(col);
          break;
        }
      }
    }

    const landmarkIdx = Math.floor(row / 15 - 1) % DHAKA_LANDMARKS.length;

    return {
      row,
      type: 'safe',
      profileId: 'safe',
      direction: 1,
      vehicles: [],
      manholes,
      puddles: [],
      props,
      hasZebra: false,
      landmark: isLandmarkRow ? DHAKA_LANDMARKS[landmarkIdx] : null,
    };
  }

  // মেইন পিচঢালা রাস্তা
  const profile = pickLaneProfile(row);
  const direction = profile.id === 'wrongBike'
    ? (row % 2 === 0 ? -1 : 1)
    : (row % 2 === 0 ? 1 : -1);

  const vehicles = createVehiclesForLane(profile, row, direction);

  // রাস্তায় খোলা ম্যানহোল (কম চান্স, যেন ফেয়ার থাকে)
  const manholes = [];
  if (row >= 4 && Math.random() < 0.22) {
    manholes.push(1 + Math.floor(Math.random() * (COLS - 2)));
  }

  // রাস্তায় জমে থাকা কাদা-পানি
  const puddles = [];
  if (row >= 3 && Math.random() < 0.35) {
    const col = Math.floor(Math.random() * (COLS - 1));
    if (!manholes.includes(col)) {
      puddles.push({
        x: col * TILE_SIZE + 8,
        width: TILE_SIZE * 1.15,
        cooldown: 0,
      });
    }
  }

  return {
    row,
    type: 'road',
    profileId: profile.id,
    direction,
    vehicles,
    manholes,
    puddles,
    props: [],
    hasZebra: row % 6 === 1 || Math.random() < 0.14,
    landmark: null,
  };
}

export function createInitialLanes() {
  const lanes = new Map();
  for (let row = -2; row <= 18; row++) {
    lanes.set(row, createLane(row));
  }
  return lanes;
}