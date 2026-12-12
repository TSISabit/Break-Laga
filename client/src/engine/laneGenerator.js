import { BUS_NAMES, DHAKA_LANDMARKS, VEHICLE_CONFIG, getRandomItem } from '../data/dhakaData';

export const PLAYABLE_COLS = 10;
export const TILE_SIZE = 64;
export const LANE_HEIGHT = 64;
export const PLAYABLE_WIDTH = PLAYABLE_COLS * TILE_SIZE; // 640px

// ওয়াইড মনিটরেও যেন একদম বাম থেকে ডান এজ পর্যন্ত গাড়ি চলে
export const TRAFFIC_MIN_X = -780;
export const TRAFFIC_MAX_X = PLAYABLE_WIDTH + 780;
export const TRAFFIC_SPAN = TRAFFIC_MAX_X - TRAFFIC_MIN_X;

export const SHOP_SIGNS = [
  { name: 'মামার টং চা', roof: '#0284c7', accent: '#facc15' },
  { name: 'বিকাশ-নগদ', roof: '#db2777', accent: '#ffffff' },
  { name: 'মায়ের দোয়া ফার্মেসি', roof: '#15803d', accent: '#fef08a' },
  { name: 'হোটেল নিরালা', roof: '#ea580c', accent: '#ffffff' },
  { name: '১০০% পাশ কোচিং', roof: '#4f46e5', accent: '#fde047' },
  { name: 'ভাই ভাই সেলুন', roof: '#0f766e', accent: '#f8fafc' },
  { name: 'মোবাইল সার্ভিসিং', roof: '#b91c1c', accent: '#fde047' },
];

const LANE_PROFILES = [
  { id: 'rickshaw', types: ['rickshaw', 'cng'], gap: 240 },
  { id: 'car', types: ['car', 'cng'], gap: 280 },
  { id: 'leguna', types: ['leguna'], gap: 340 },
  { id: 'bus', types: ['bus'], gap: 440 },
  { id: 'wrongBike', types: ['wrongBike'], gap: 290 },
];

function pickLaneProfile(row) {
  if (row <= 4) {
    return Math.random() < 0.6 ? LANE_PROFILES[0] : LANE_PROFILES[1];
  }
  const r = Math.random();
  if (row <= 12) {
    if (r < 0.3) return LANE_PROFILES[0];
    if (r < 0.56) return LANE_PROFILES[1];
    if (r < 0.76) return LANE_PROFILES[2];
    if (r < 0.91) return LANE_PROFILES[3];
    return LANE_PROFILES[4];
  }
  if (r < 0.2) return LANE_PROFILES[0];
  if (r < 0.38) return LANE_PROFILES[1];
  if (r < 0.6) return LANE_PROFILES[2];
  if (r < 0.82) return LANE_PROFILES[3];
  return LANE_PROFILES[4];
}

function createVehiclesForLane(profile, row, direction) {
  const difficultyBoost = Math.min(Math.max(row, 0) * 0.032, 2.3);
  const sampleCfg = VEHICLE_CONFIG[profile.types[0]];
  const baseSpeed =
    sampleCfg.minSpeed +
    Math.random() * (sampleCfg.maxSpeed - sampleCfg.minSpeed) +
    difficultyBoost;

  const vehicles = [];
  let cursor = TRAFFIC_MIN_X + Math.random() * 140;
  let idx = 0;

  while (cursor < TRAFFIC_MAX_X - 180) {
    const typeKey = getRandomItem(profile.types);
    const cfg = VEHICLE_CONFIG[typeKey];

    vehicles.push({
      id: `${row}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      type: typeKey,
      label: typeKey === 'bus' ? getRandomItem(BUS_NAMES) : cfg.label,
      x: cursor,
      width: cfg.width,
      height: cfg.height,
      baseSpeed,
      currentSpeed: baseSpeed,
      direction,
      obeysHand: cfg.obeysHand,
      canSplashMud: cfg.canSplashMud,
      color: getRandomItem(cfg.colors),
      isBraking: false,
    });

    const extraGap = Math.random() * 165;
    cursor += cfg.width + profile.gap + extraGap;
    idx += 1;
  }

  return vehicles;
}

function createFlankDecor(row) {
  // প্লেয়েবল করিডোরের বাম ও ডান পাশে ঢাকার দোকান, গাছ ও মেট্রো পিলার
  const leftItems = [];
  const rightItems = [];

  for (let i = 1; i <= 5; i++) {
    const pick = Math.random();
    if (pick < 0.45) {
      leftItems.push({ slot: i, kind: 'shop', shop: getRandomItem(SHOP_SIGNS) });
    } else if (pick < 0.78) {
      leftItems.push({ slot: i, kind: 'tree' });
    } else {
      leftItems.push({ slot: i, kind: 'metroPillar' });
    }

    const pickR = Math.random();
    if (pickR < 0.45) {
      rightItems.push({ slot: i, kind: 'shop', shop: getRandomItem(SHOP_SIGNS) });
    } else if (pickR < 0.78) {
      rightItems.push({ slot: i, kind: 'tree' });
    } else {
      rightItems.push({ slot: i, kind: 'metroPillar' });
    }
  }

  return { leftItems, rightItems, hasWire: row % 4 === 0 };
}

export function createLane(row) {
  if (row <= 0) {
    return {
      row,
      type: 'safe',
      profileId: 'safe',
      direction: 1,
      vehicles: [],
      manholes: [],
      puddles: [],
      props:
        row === -1
          ? [
              { col: 0, kind: 'teaStall', shop: SHOP_SIGNS[0] },
              { col: 9, kind: 'tree' },
            ]
          : [],
      flanks: createFlankDecor(row),
      hasZebra: false,
      hasMetroMedian: row === -2,
      landmark: row === 0 ? 'মিরপুর রোড — যাত্রা শুরু' : null,
    };
  }

  const isLandmarkRow = row > 0 && row % 14 === 0;
  const isSafeDivider = isLandmarkRow || row % 6 === 0;

  if (isSafeDivider) {
    const props = [];
    const manholes = [];
    const usedCols = new Set();

    const propCount = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < propCount; i++) {
      const col = Math.floor(Math.random() * PLAYABLE_COLS);
      if (!usedCols.has(col)) {
        usedCols.add(col);
        const r = Math.random();
        if (r < 0.35) {
          props.push({ col, kind: 'teaStall', shop: getRandomItem(SHOP_SIGNS) });
        } else if (r < 0.65) {
          props.push({ col, kind: 'tree' });
        } else if (r < 0.85) {
          props.push({ col, kind: 'metroPillar' });
        } else {
          props.push({ col, kind: 'barrier' });
        }
      }
    }

    if (row >= 6 && Math.random() < 0.45) {
      for (let attempt = 0; attempt < 6; attempt++) {
        const col = Math.floor(Math.random() * PLAYABLE_COLS);
        if (!usedCols.has(col)) {
          usedCols.add(col);
          manholes.push(col);
          break;
        }
      }
    }

    const landmarkIdx = Math.floor(row / 14 - 1) % DHAKA_LANDMARKS.length;

    return {
      row,
      type: 'safe',
      profileId: 'safe',
      direction: 1,
      vehicles: [],
      manholes,
      puddles: [],
      props,
      flanks: createFlankDecor(row),
      hasZebra: false,
      hasMetroMedian: row % 12 === 0,
      landmark: isLandmarkRow ? DHAKA_LANDMARKS[landmarkIdx] : null,
    };
  }

  const profile = pickLaneProfile(row);
  const direction =
    profile.id === 'wrongBike'
      ? row % 2 === 0
        ? -1
        : 1
      : row % 2 === 0
        ? 1
        : -1;

  const vehicles = createVehiclesForLane(profile, row, direction);

  const manholes = [];
  if (row >= 4 && Math.random() < 0.24) {
    manholes.push(1 + Math.floor(Math.random() * (PLAYABLE_COLS - 2)));
  }

  const puddles = [];
  if (row >= 3 && Math.random() < 0.38) {
    const col = Math.floor(Math.random() * (PLAYABLE_COLS - 1));
    if (!manholes.includes(col)) {
      puddles.push({
        x: col * TILE_SIZE + 8,
        width: TILE_SIZE * 1.25,
        cooldown: 0,
      });
    }
  }

  // রাস্তায় ফাটল/প্যাচ টেক্সচারের জন্য ফিক্সড সিড
  const cracks = [
    { x: ((row * 97) % 520) + 40, len: 26 + (row % 3) * 12 },
    { x: ((row * 173) % 560) + 20, len: 18 + (row % 4) * 10 },
  ];

  return {
    row,
    type: 'road',
    profileId: profile.id,
    direction,
    vehicles,
    manholes,
    puddles,
    props: [],
    flanks: createFlankDecor(row),
    cracks,
    hasZebra: row % 6 === 1 || Math.random() < 0.16,
    hasMetroMedian: false,
    landmark: null,
  };
}

export function createInitialLanes() {
  const lanes = new Map();
  for (let row = -3; row <= 26; row++) {
    lanes.set(row, createLane(row));
  }
  return lanes;
}