import * as THREE from 'three';
import {
  BUS_NAMES,
  DHAKA_LANDMARKS,
  HAND_RAISE_SHOUTS,
  MUD_SPLASH_SHOUTS,
  getDeathQuote,
  getRandomItem,
} from '../data/dhakaData';
import { soundEngine } from '../utils/soundEngine';
import {
  createBuildingTexture,
  createBusTexture,
  createCurbTexture,
  createFootpathTexture,
  createPillarBannerTexture,
  createRickshawArtTexture,
  createSignboardTexture,
} from './dhakaTextures';

const TILE_X = 2.6;
const LANE_Z = 3.8;
const MIN_COL = -5;
const MAX_COL = 5;
const TRAFFIC_LIMIT_X = 46;

const SHOP_SIGNS = [
  { text: 'মামার টং চা', bg: '#581c87' },
  { text: 'হোটেল নিরালা', bg: '#991b1b' },
  { text: 'বিকাশ এজেন্ট', bg: '#be185d' },
  { text: 'মায়ের দোয়া ফার্মেসি', bg: '#065f46' },
  { text: '১০০% পাশ কোচিং', bg: '#1e3a8a' },
  { text: 'ভাই ভাই সেলুন', bg: '#0f766e' },
];

const CHARACTER_OUTFITS = {
  student: { shirt: '#0ea5e9', pants: '#1e293b', bag: '#1d4ed8' },
  office: { shirt: '#f8fafc', pants: '#334155', bag: '#0f172a' },
  mama: { shirt: '#16a34a', pants: '#3f3f46', bag: '#dc2626' },
};

const LANE_PROFILES = [
  { id: 'rickshaw', types: ['rickshaw', 'cng'], minSpeed: 5.2, maxSpeed: 7.4, gap: 11.5 },
  { id: 'car', types: ['car', 'cng'], minSpeed: 6.8, maxSpeed: 9.4, gap: 13.5 },
  { id: 'leguna', types: ['leguna'], minSpeed: 9.2, maxSpeed: 12.6, gap: 15.5 },
  { id: 'bus', types: ['bus'], minSpeed: 8.6, maxSpeed: 11.8, gap: 20.0 },
  { id: 'wrongBike', types: ['wrongBike'], minSpeed: 11.5, maxSpeed: 15.2, gap: 13.5 },
];

function createHorizontalRoadTexture(hasZebra = false) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#4c5259';
  ctx.fillRect(0, 0, 512, 256);

  // পিচের গ্রেইন ও ফাটল
  for (let i = 0; i < 900; i++) {
    const x = (i * 89) % 512;
    const y = (i * 53) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.05)';
    ctx.fillRect(x, y, 3, 3);
  }

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(90, 95);
  ctx.lineTo(130, 125);
  ctx.lineTo(170, 110);
  ctx.stroke();

  // নিচে ও উপরে ড্যাশড লেন বর্ডার
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  for (let x = 20; x < 512; x += 96) {
    ctx.fillRect(x, 6, 48, 8);
    ctx.fillRect(x, 242, 48, 8);
  }

  if (hasZebra) {
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let x = 28; x < 512; x += 64) {
      ctx.fillRect(x, 38, 30, 180);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 1);
  tex.anisotropy = 4;
  return tex;
}

export class DhakaWorld3D {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.disposed = false;

    this.demoMode = true;
    this.paused = false;
    this.theme = 'day';
    this.avatar = 'student';

    this.rows = new Map();

    this.initRendererAndScene();
    this.initTextures();
    this.buildPlayerRig();
    this.buildRainParticles();

    this.resetGameState(true);

    this.lastTime = performance.now();
    this.lastHudSync = 0;
    this.animId = null;

    this.handleResize = this.handleResize.bind(this);
    this.loop = this.loop.bind(this);
    window.addEventListener('resize', this.handleResize);

    this.loop(this.lastTime);
  }

  initRendererAndScene() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#8ec5e8');
    this.scene.fog = new THREE.Fog('#b9d9eb', 34, 118);

    // 3D রাস্তা পারাপারের থার্ড-পার্সন স্ট্রিট ক্যামেরা (পেছন থেকে পুরো রাস্তা, গাড়ি ও মেট্রো রেল দেখা যাবে)
    this.camera = new THREE.PerspectiveCamera(56, w / h, 0.2, 160);
    this.camera.position.set(0, 7.6, 11.4);
    this.camera.lookAt(0, 1.0, -14);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);

    this.hemiLight = new THREE.HemisphereLight('#ffffff', '#6b7280', 1.15);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#fff7ed', 1.4);
    this.sunLight.position.set(22, 34, 18);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    this.scene.add(this.sunLight);
  }

  initTextures() {
    const footpathTex = createFootpathTexture();
    footpathTex.repeat.set(16, 1);

    const curbTex = createCurbTexture();
    curbTex.repeat.set(24, 1);

    this.textures = {
      road: createHorizontalRoadTexture(false),
      zebraRoad: createHorizontalRoadTexture(true),
      footpath: footpathTex,
      curb: curbTex,
      rickshawArt: createRickshawArtTexture(),
      buildings: [
        createBuildingTexture('#a85741', '#f3ede2'),
        createBuildingTexture('#d6c6a8', '#fef3c7'),
        createBuildingTexture('#b87450', '#e5e7eb'),
        createBuildingTexture('#c9b392', '#f8fafc'),
      ],
      banners: [
        createPillarBannerTexture(0),
        createPillarBannerTexture(1),
        createPillarBannerTexture(2),
      ],
      signs: SHOP_SIGNS.map((s) => createSignboardTexture(s.text, s.bg)),
      buses: [
        createBusTexture('তুরাগ বাস', '#dc2626'),
        createBusTexture('রাইদা বাস', '#1d4ed8'),
        createBusTexture('বলাকা বাস', '#d97706'),
        createBusTexture('ভিক্টর ক্লাসিক', '#059669'),
      ],
    };

    this.sharedMats = {
      road: new THREE.MeshStandardMaterial({ map: this.textures.road, roughness: 0.9 }),
      zebraRoad: new THREE.MeshStandardMaterial({ map: this.textures.zebraRoad, roughness: 0.9 }),
      footpath: new THREE.MeshStandardMaterial({ map: this.textures.footpath, roughness: 0.95 }),
      curb: new THREE.MeshStandardMaterial({ map: this.textures.curb, roughness: 0.85 }),
      viaduct: new THREE.MeshStandardMaterial({ color: '#d6d3cd', roughness: 0.85 }),
      pillar: new THREE.MeshStandardMaterial({ color: '#d1d5db', roughness: 0.85 }),
      bush: new THREE.MeshStandardMaterial({ color: '#2e6f28', roughness: 0.9 }),
    };
  }

  // 3D পথচারী ক্যারেক্টার (ডান হাত তোলার অ্যানিমেশনসহ!)
  buildPlayerRig() {
    this.playerGroup = new THREE.Group();

    this.pantsMat = new THREE.MeshStandardMaterial({ color: '#1e293b' });
    this.shirtMat = new THREE.MeshStandardMaterial({ color: '#0ea5e9' });
    this.bagMat = new THREE.MeshStandardMaterial({ color: '#1d4ed8' });
    const skinMat = new THREE.MeshStandardMaterial({ color: '#f1c29b' });
    const hairMat = new THREE.MeshStandardMaterial({ color: '#0f172a' });

    // পা
    this.leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.85, 0.28), this.pantsMat);
    this.leftLeg.position.set(-0.18, 0.42, 0);
    this.rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.85, 0.28), this.pantsMat);
    this.rightLeg.position.set(0.18, 0.42, 0);
    this.playerGroup.add(this.leftLeg, this.rightLeg);

    // শরীর (শার্ট/পাঞ্জাবি)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.88, 0.42), this.shirtMat);
    torso.position.set(0, 1.28, 0);
    torso.castShadow = true;
    this.playerGroup.add(torso);

    // ব্যাকপ্যাক / গামছা
    const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.68, 0.24), this.bagMat);
    backpack.position.set(0, 1.3, 0.3);
    this.playerGroup.add(backpack);

    // বাম হাত
    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.72, 0.22), this.shirtMat);
    leftArm.position.set(-0.48, 1.24, 0);
    this.playerGroup.add(leftArm);

    // ডান হাত পিভট — Space চাপলে এই হাতটাই ওপরে উঠে "হাত দেখাবে!"
    this.rightArmPivot = new THREE.Group();
    this.rightArmPivot.position.set(0.48, 1.56, 0);
    const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.75, 0.22), this.shirtMat);
    rightArm.position.set(0, -0.32, 0);
    const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), skinMat);
    rightHand.position.set(0, -0.72, 0);
    this.rightArmPivot.add(rightArm, rightHand);
    this.playerGroup.add(this.rightArmPivot);

    // মাথা ও চুল
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 14), skinMat);
    head.position.set(0, 2.02, 0);
    head.castShadow = true;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.31, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    hair.position.set(0, 2.05, 0.02);
    this.playerGroup.add(head, hair);

    // "হাত দেখাও!" গোল হলুদ অরা রিং
    this.handRing = new THREE.Mesh(
      new THREE.RingGeometry(1.3, 1.85, 32),
      new THREE.MeshBasicMaterial({
        color: '#facc15',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.82,
      })
    );
    this.handRing.rotation.x = -Math.PI / 2;
    this.handRing.position.y = 0.09;
    this.handRing.visible = false;
    this.playerGroup.add(this.handRing);

    this.scene.add(this.playerGroup);
  }

  buildRainParticles() {
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 1] = Math.random() * 18;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: '#bae6fd',
      size: 0.16,
      transparent: true,
      opacity: 0.65,
    });
    this.rainPoints = new THREE.Points(geo, mat);
    this.rainPoints.visible = false;
    this.scene.add(this.rainPoints);
  }

  createTrafficMesh(type, colorHex) {
    const group = new THREE.Group();
    let halfW = 0.9; // Z বরাবর (রাস্তার লেন প্রস্থের দিকে)
    let halfL = 1.6; // X বরাবর (গাড়ির দৈর্ঘ্য)
    let label = 'সিএনজি অটোরিকশা';
    let obeysHand = true;
    let canSplashMud = false;

    if (type === 'bus') {
      const busTex = getRandomItem(this.textures.buses);
      const busIdx = this.textures.buses.indexOf(busTex);
      label = BUS_NAMES[busIdx] || 'তুরাগ বাস';
      obeysHand = false;
      canSplashMud = true;
      halfW = 1.15;
      halfL = 3.4;

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.3, 2.7, 6.8),
        new THREE.MeshStandardMaterial({ map: busTex, roughness: 0.6 })
      );
      body.position.y = 1.6;
      body.castShadow = true;
      group.add(body);
    } else if (type === 'leguna') {
      label = 'লেগুনা';
      obeysHand = false;
      canSplashMud = true;
      halfW = 0.98;
      halfL = 2.05;

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 1.9, 4.1),
        new THREE.MeshStandardMaterial({ color: colorHex || '#0ea5e9', roughness: 0.65 })
      );
      body.position.y = 1.2;
      body.castShadow = true;
      group.add(body);

      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.16, 3.6),
        new THREE.MeshStandardMaterial({ color: '#e2e8f0' })
      );
      roof.position.y = 2.22;
      group.add(roof);
    } else if (type === 'rickshaw') {
      label = 'ব্যাটারি রিকশা';
      obeysHand = true;
      canSplashMud = false;
      halfW = 0.82;
      halfL = 1.35;

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 1.2, 1.5),
        new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.55 })
      );
      body.position.set(0, 1.0, 0.35);
      body.castShadow = true;
      group.add(body);

      // রিকশার রঙিন আর্ট প্যানেল (দুই পাশে ও পেছনে)
      const artBack = new THREE.Mesh(
        new THREE.PlaneGeometry(1.38, 1.12),
        new THREE.MeshStandardMaterial({ map: this.textures.rickshawArt })
      );
      artBack.position.set(0, 1.0, 1.12);
      group.add(artBack);

      const hood = new THREE.Mesh(
        new THREE.BoxGeometry(1.52, 0.24, 1.6),
        new THREE.MeshStandardMaterial({ color: '#facc15' })
      );
      hood.position.set(0, 1.7, 0.35);
      group.add(hood);

      const driver = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.72, 0.4),
        new THREE.MeshStandardMaterial({ color: '#0284c7' })
      );
      driver.position.set(0, 1.2, -0.75);
      group.add(driver);

      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 10, 10),
        new THREE.MeshStandardMaterial({ color: '#d9a074' })
      );
      head.position.set(0, 1.72, -0.75);
      group.add(head);
    } else if (type === 'cng') {
      label = 'সিএনজি অটোরিকশা';
      obeysHand = true;
      canSplashMud = false;
      halfW = 0.82;
      halfL = 1.35;

      const lower = new THREE.Mesh(
        new THREE.BoxGeometry(1.55, 0.95, 2.6),
        new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.5 })
      );
      lower.position.y = 0.7;
      lower.castShadow = true;
      group.add(lower);

      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(1.48, 0.72, 2.0),
        new THREE.MeshStandardMaterial({ color: '#1f2937' })
      );
      canopy.position.set(0, 1.5, 0.15);
      group.add(canopy);
    } else if (type === 'wrongBike') {
      label = 'উল্টো বাইক';
      obeysHand = false;
      canSplashMud = false;
      halfW = 0.55;
      halfL = 1.05;

      const bike = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.72, 2.0),
        new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.4 })
      );
      bike.position.y = 0.58;
      bike.castShadow = true;
      group.add(bike);

      const rider = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.78, 0.45),
        new THREE.MeshStandardMaterial({ color: '#111827' })
      );
      rider.position.set(0, 1.32, 0.08);
      group.add(rider);

      const helmet = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 10, 10),
        new THREE.MeshStandardMaterial({ color: '#facc15' })
      );
      helmet.position.set(0, 1.88, 0.08);
      group.add(helmet);
    } else {
      label = 'প্রাইভেট কার';
      obeysHand = true;
      canSplashMud = true;
      halfW = 0.94;
      halfL = 1.95;

      const base = new THREE.Mesh(
        new THREE.BoxGeometry(1.85, 0.72, 3.8),
        new THREE.MeshStandardMaterial({ color: colorHex || '#e2e8f0', roughness: 0.4 })
      );
      base.position.y = 0.6;
      base.castShadow = true;
      group.add(base);

      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(1.62, 0.62, 2.05),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.2 })
      );
      cabin.position.set(0, 1.24, 0.1);
      group.add(cabin);
    }

    // সামনের হেডলাইট ও পেছনের ব্রেক লাইট
    const hlMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });
    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.08), hlMat);
    hlL.position.set(-halfW * 0.6, 0.8, -halfL - 0.02);
    const hlR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.08), hlMat);
    hlR.position.set(halfW * 0.6, 0.8, -halfL - 0.02);

    const brakeMat = new THREE.MeshBasicMaterial({ color: '#7f1d1d' });
    const brL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.08), brakeMat);
    brL.position.set(-halfW * 0.6, 0.8, halfL + 0.02);
    const brR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.08), brakeMat);
    brR.position.set(halfW * 0.6, 0.8, halfL + 0.02);
    group.add(hlL, hlR, brL, brR);

    return { group, halfW, halfL, label, obeysHand, canSplashMud, brakeMat };
  }

  createManholeMesh() {
    const group = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 0.88, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: '#3f3f46' })
    );
    ring.position.y = 0.04;
    group.add(ring);

    const hole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.68, 0.1, 16),
      new THREE.MeshBasicMaterial({ color: '#050505' })
    );
    hole.position.y = 0.05;
    group.add(hole);

    // ঢাকার আইকনিক গাছের ডাল + লাল কাপড়!
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.06, 1.75, 6),
      new THREE.MeshStandardMaterial({ color: '#78350f' })
    );
    stick.position.set(0, 0.88, 0);
    stick.rotation.z = -0.14;
    group.add(stick);

    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.36, 0.05),
      new THREE.MeshStandardMaterial({ color: '#dc2626' })
    );
    flag.position.set(0.36, 1.56, 0);
    group.add(flag);

    return group;
  }

  createPuddleMesh() {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.3, 0.04, 18),
      new THREE.MeshStandardMaterial({
        color: '#713f12',
        roughness: 0.15,
        metalness: 0.25,
        transparent: true,
        opacity: 0.82,
      })
    );
    mesh.position.y = 0.03;
    return mesh;
  }

  createPropMesh(kind, idx) {
    const group = new THREE.Group();
    if (kind === 'umbrellaStall') {
      const table = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.0, 1.5),
        new THREE.MeshStandardMaterial({ color: '#78350f' })
      );
      table.position.y = 0.55;
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 2.5, 6),
        new THREE.MeshStandardMaterial({ color: '#334155' })
      );
      pole.position.y = 1.6;
      const umb = new THREE.Mesh(
        new THREE.ConeGeometry(1.35, 0.6, 8),
        new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? '#facc15' : '#0284c7' })
      );
      umb.position.y = 2.9;
      group.add(table, pole, umb);
    } else if (kind === 'metroPillar') {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(1.55, 8.8, 1.55),
        this.sharedMats.pillar
      );
      pillar.position.y = 4.4;
      pillar.castShadow = true;
      const banner = new THREE.Mesh(
        new THREE.BoxGeometry(1.62, 3.4, 1.62),
        new THREE.MeshStandardMaterial({
          map: this.textures.banners[Math.abs(idx) % this.textures.banners.length],
        })
      );
      banner.position.y = 3.9;
      group.add(pillar, banner);
    } else {
      // সবুজ গাছ / বুশ
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.22, 1.5, 7),
        new THREE.MeshStandardMaterial({ color: '#78350f' })
      );
      trunk.position.y = 0.75;
      const leaves = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 0), this.sharedMats.bush);
      leaves.position.y = 2.0;
      leaves.castShadow = true;
      group.add(trunk, leaves);
    }
    return group;
  }

  addFlankDhakaBuildings(group, row) {
    // প্রতি ৩ রো পরপর বাম ও ডান প্রান্তে ঢাকার বহুতল লাল-বেইজ বিল্ডিং ও দোকানের সাইনবোর্ড!
    if (Math.abs(row) % 3 !== 0) return;

    const sideXs = [-21.5, 21.5];
    sideXs.forEach((sx, sIdx) => {
      const h = 11 + (Math.abs(row + sIdx) % 3) * 3;
      const bMat = new THREE.MeshStandardMaterial({
        map: this.textures.buildings[Math.abs(row + sIdx) % this.textures.buildings.length],
        roughness: 0.9,
      });
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(8.5, h, LANE_Z * 2.8), bMat);
      bldg.position.set(sx, h / 2, 0);
      group.add(bldg);

      // রঙিন দোকানের শামিয়ানা ও বাংলা সাইনবোর্ড
      const inwardX = sx < 0 ? sx + 5.1 : sx - 5.1;
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.14, LANE_Z * 2.2),
        new THREE.MeshStandardMaterial({ color: (row + sIdx) % 2 === 0 ? '#dc2626' : '#1d4ed8' })
      );
      awning.position.set(inwardX, 3.0, 0);
      awning.rotation.z = sx < 0 ? -0.25 : 0.25;
      group.add(awning);

      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 1.3, 4.4),
        new THREE.MeshStandardMaterial({
          map: this.textures.signs[Math.abs(row * 2 + sIdx) % this.textures.signs.length],
        })
      );
      sign.position.set(sx < 0 ? sx + 4.35 : sx - 4.35, 4.1, 0);
      group.add(sign);
    });
  }

  pickLaneProfile(row) {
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

  createRow(row) {
    const group = new THREE.Group();
    const zPos = -row * LANE_Z;
    group.position.set(0, 0, zPos);

    this.addFlankDhakaBuildings(group, row);

    const isStartArea = row <= 0;
    const isMetroDivider = row > 0 && row % 6 === 0 && row % 12 !== 0;
    const isFootpath = isStartArea || (row > 0 && row % 12 === 0);

    if (isFootpath || isMetroDivider) {
      // নিরাপদ ফুটপাত অথবা হলুদ-কালো রোড ডিভাইডার (মাথার ওপর মেট্রো রেল!)
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(92, 0.28, LANE_Z),
        isMetroDivider ? this.sharedMats.curb : this.sharedMats.footpath
      );
      strip.position.y = 0.14;
      strip.receiveShadow = true;
      group.add(strip);

      // ফুটপাতের দুই প্রান্তে হলুদ-কালো কার্ব
      if (isFootpath) {
        const curbFront = new THREE.Mesh(new THREE.BoxGeometry(92, 0.3, 0.28), this.sharedMats.curb);
        curbFront.position.set(0, 0.15, -LANE_Z / 2 + 0.14);
        const curbBack = new THREE.Mesh(new THREE.BoxGeometry(92, 0.3, 0.28), this.sharedMats.curb);
        curbBack.position.set(0, 0.15, LANE_Z / 2 - 0.14);
        group.add(curbFront, curbBack);
      }

      // ডিভাইডারের ঠিক ওপর দিয়ে চলে যাওয়া ঢাকার মেট্রো রেল ভায়াডাক্ট (MRT-6)!
      if (isMetroDivider) {
        const viaduct = new THREE.Mesh(
          new THREE.BoxGeometry(92, 1.35, 3.6),
          this.sharedMats.viaduct
        );
        viaduct.position.y = 9.0;
        viaduct.castShadow = true;
        group.add(viaduct);
      }

      const blockedCols = new Set();
      const manholes = [];

      if (row > 0) {
        if (isMetroDivider) {
          // মেট্রো রেলের বিশাল পিলার ও ঝোপঝাড় (অন্তত ৭টা ঘর ফাঁকা থাকবে পার হওয়ার জন্য)
          [-4, 0, 4].forEach((c, idx) => {
            blockedCols.add(c);
            const p = this.createPropMesh('metroPillar', row + idx);
            p.position.set(c * TILE_X, 0.25, 0);
            group.add(p);
          });
          [-2, 2].forEach((c) => {
            if (Math.random() < 0.55) {
              const bush = new THREE.Mesh(
                new THREE.DodecahedronGeometry(0.45, 0),
                this.sharedMats.bush
              );
              bush.scale.set(1.2, 0.7, 1.2);
              bush.position.set(c * TILE_X, 0.52, 0);
              group.add(bush);
            }
          });
        } else {
          // ফুটপাতে হলুদ ছাতাওয়ালা চা-ফুচকার দোকান বা গাছ
          const propCount = 2 + Math.floor(Math.random() * 2);
          for (let i = 0; i < propCount; i++) {
            const c = MIN_COL + Math.floor(Math.random() * (MAX_COL - MIN_COL + 1));
            if (!blockedCols.has(c)) {
              blockedCols.add(c);
              const kind = Math.random() < 0.5 ? 'umbrellaStall' : 'tree';
              const prop = this.createPropMesh(kind, row + i);
              prop.position.set(c * TILE_X, 0.25, 0);
              group.add(prop);
            }
          }

          // মাঝেমধ্যে ফুটপাতেও লাল কাপড় বাঁধা খোলা ম্যানহোল
          if (Math.random() < 0.45) {
            for (let t = 0; t < 5; t++) {
              const mc = MIN_COL + 1 + Math.floor(Math.random() * (MAX_COL - MIN_COL - 1));
              if (!blockedCols.has(mc)) {
                manholes.push(mc);
                const mh = this.createManholeMesh();
                mh.position.set(mc * TILE_X, 0.26, 0);
                group.add(mh);
                break;
              }
            }
          }
        }
      } else if (row === 0) {
        // স্টার্ট ফুটপাতের দুই প্রান্তে চা-দোকান ও গাছ
        [-5, 5].forEach((c, idx) => {
          blockedCols.add(c);
          const prop = this.createPropMesh(idx === 0 ? 'umbrellaStall' : 'tree', idx);
          prop.position.set(c * TILE_X, 0.25, 0);
          group.add(prop);
        });
      }

      const landmark =
        row > 0 && row % 12 === 0
          ? DHAKA_LANDMARKS[Math.floor(row / 12 - 1) % DHAKA_LANDMARKS.length]
          : null;

      this.scene.add(group);
      return {
        row,
        type: 'safe',
        group,
        vehicles: [],
        blockedCols,
        manholes,
        puddles: [],
        landmark,
      };
    }

    // মেইন পিচঢালা ঢাকার রাস্তা (আড়াআড়ি গাড়ি চলবে!)
    const hasZebra = row % 6 === 1 || Math.random() < 0.16;
    const roadMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(92, LANE_Z),
      hasZebra ? this.sharedMats.zebraRoad : this.sharedMats.road
    );
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.receiveShadow = true;
    group.add(roadMesh);

    const profile = this.pickLaneProfile(row);
    const direction = row % 2 === 0 ? 1 : -1;
    const diffBoost = Math.min(row * 0.12, 4.8);
    const baseSpeed =
      profile.minSpeed + Math.random() * (profile.maxSpeed - profile.minSpeed) + diffBoost;

    const vehicles = [];
    let cursor = -TRAFFIC_LIMIT_X + Math.random() * 8;
    const colors = ['#e2e8f0', '#38bdf8', '#f97316', '#94a3b8'];

    while (cursor < TRAFFIC_LIMIT_X - 10) {
      const typeKey = getRandomItem(profile.types);
      const built = this.createTrafficMesh(typeKey, getRandomItem(colors));
      built.group.position.set(cursor, 0, 0);
      built.group.rotation.y = direction === 1 ? -Math.PI / 2 : Math.PI / 2;
      group.add(built.group);

      vehicles.push({
        mesh: built.group,
        brakeMat: built.brakeMat,
        type: typeKey,
        label: built.label,
        obeysHand: built.obeysHand,
        canSplashMud: built.canSplashMud,
        x: cursor,
        halfW: built.halfW,
        halfL: built.halfL,
        baseSpeed,
        currentSpeed: baseSpeed,
        direction,
        isBraking: false,
        nearMissed: false,
      });

      cursor += built.halfL * 2 + profile.gap + Math.random() * 9.5;
    }

    // রাস্তায় খোলা ম্যানহোল (লাল কাপড় বাঁধা ডালসহ)
    const manholes = [];
    if (row >= 3 && Math.random() < 0.22) {
      const mc = MIN_COL + 1 + Math.floor(Math.random() * (MAX_COL - MIN_COL - 1));
      manholes.push(mc);
      const mh = this.createManholeMesh();
      mh.position.set(mc * TILE_X, 0.02, 0);
      group.add(mh);
    }

    // রাস্তায় জমে থাকা কাদা-পানি
    const puddles = [];
    if (row >= 2 && Math.random() < 0.34) {
      const pc = MIN_COL + 1 + Math.floor(Math.random() * (MAX_COL - MIN_COL - 1));
      if (!manholes.includes(pc)) {
        const pMesh = this.createPuddleMesh();
        pMesh.position.set(pc * TILE_X, 0.02, 0);
        group.add(pMesh);
        puddles.push({ x: pc * TILE_X, cooldown: 0 });
      }
    }

    this.scene.add(group);
    return {
      row,
      type: 'road',
      profileId: profile.id,
      direction,
      group,
      vehicles,
      blockedCols: new Set(),
      manholes,
      puddles,
      landmark: null,
    };
  }

  clearAllRows() {
    for (const r of this.rows.values()) {
      this.scene.remove(r.group);
    }
    this.rows.clear();
  }

  ensureRowsAround(centerRow) {
    for (let r = centerRow - 4; r <= centerRow + 22; r++) {
      if (!this.rows.has(r)) {
        this.rows.set(r, this.createRow(r));
      }
    }
    for (const [key, data] of this.rows.entries()) {
      if (key < centerRow - 6) {
        this.scene.remove(data.group);
        this.rows.delete(key);
      }
    }
  }

  resetGameState(demoMode = false) {
    this.demoMode = demoMode;
    this.paused = false;
    this.status = 'playing';

    this.clearAllRows();
    this.ensureRowsAround(0);

    this.playerCol = 0;
    this.playerRow = 0;
    this.visualX = 0;
    this.visualZ = 0;
    this.hopTimer = 0;

    this.maxRowReached = 0;
    this.bonusPoints = 0;
    this.score = 0;
    this.handRaisesUsed = 0;
    this.charge = 100;
    this.handTimer = 0;
    this.mudTimer = 0;
    this.screenShake = 0;
    this.currentLandmark = 'মিরপুর ১০ গোলচত্বর';
    this.toastText = '';
    this.toastTimer = 0;

    this.playerGroup.position.set(0, 0.28, 0);
    this.playerGroup.rotation.set(0, 0, 0);
    this.rightArmPivot.rotation.x = 0;
    this.handRing.visible = false;

    this.emitHud();
  }

  setAvatar(avatar) {
    const key = CHARACTER_OUTFITS[avatar] ? avatar : 'student';
    this.avatar = key;
    const outfit = CHARACTER_OUTFITS[key];
    this.shirtMat.color.set(outfit.shirt);
    this.pantsMat.color.set(outfit.pants);
    this.bagMat.color.set(outfit.bag);
  }

  setTheme(theme) {
    this.theme = theme;
    if (theme === 'evening') {
      this.scene.background = new THREE.Color('#c26d48');
      this.scene.fog = new THREE.Fog('#b56343', 30, 110);
      this.sunLight.color.set('#fb923c');
      this.sunLight.intensity = 1.2;
      this.hemiLight.intensity = 0.85;
      this.rainPoints.visible = false;
    } else if (theme === 'rain') {
      this.scene.background = new THREE.Color('#475569');
      this.scene.fog = new THREE.Fog('#475569', 26, 98);
      this.sunLight.color.set('#cbd5e1');
      this.sunLight.intensity = 0.72;
      this.hemiLight.intensity = 0.75;
      this.rainPoints.visible = true;
    } else {
      this.scene.background = new THREE.Color('#8ec5e8');
      this.scene.fog = new THREE.Fog('#b9d9eb', 34, 118);
      this.sunLight.color.set('#fff7ed');
      this.sunLight.intensity = 1.4;
      this.hemiLight.intensity = 1.15;
      this.rainPoints.visible = false;
    }
  }

  setPaused(val) {
    this.paused = Boolean(val);
    this.emitHud();
  }

  showToast(text) {
    this.toastText = text;
    this.toastTimer = 2.0;
  }

  // ১ কদম রাস্তা পার হওয়া বা ডানে-বামে সরা
  movePlayer(dCol, dRow) {
    if (this.demoMode || this.paused || this.status !== 'playing') return false;

    const nextCol = this.playerCol + dCol;
    const nextRow = this.playerRow + dRow;

    if (nextCol < MIN_COL || nextCol > MAX_COL) return false;
    const minRow = Math.max(0, this.maxRowReached - 3);
    if (nextRow < minRow) return false;

    const targetRowData = this.rows.get(nextRow);
    if (!targetRowData) return false;

    if (targetRowData.blockedCols.has(nextCol)) {
      this.screenShake = 0.16;
      return false;
    }

    this.playerCol = nextCol;
    this.playerRow = nextRow;
    this.hopTimer = 0.16;

    // হাঁটার দিকে মুখ ঘোরানো
    if (dRow > 0) this.playerGroup.rotation.y = 0;
    else if (dRow < 0) this.playerGroup.rotation.y = Math.PI;
    else if (dCol < 0) this.playerGroup.rotation.y = Math.PI / 2;
    else if (dCol > 0) this.playerGroup.rotation.y = -Math.PI / 2;

    soundEngine.playStep();

    if (nextRow > this.maxRowReached) {
      this.maxRowReached = nextRow;
      this.score = this.maxRowReached * 10 + this.bonusPoints;
      this.ensureRowsAround(nextRow);

      if (targetRowData.landmark) {
        this.currentLandmark = targetRowData.landmark;
        soundEngine.playMilestone();
        this.showToast(`📍 ${targetRowData.landmark}`);
      }
    }

    // খোলা ম্যানহোলে পা পড়েছে কি না চেক!
    if (targetRowData.manholes.includes(nextCol)) {
      this.visualX = nextCol * TILE_X;
      this.visualZ = -nextRow * LANE_Z;
      this.triggerGameOver('খোলা ম্যানহোল', 'manhole', true);
      return true;
    }

    this.emitHud();
    return true;
  }

  // "হাত দেখানো!" সুপারপাওয়ার — রিকশা, সিএনজি ও কার থামবে; বাস-লেগুনা-উল্টো বাইক থামবে না!
  triggerHandRaise() {
    if (this.demoMode || this.paused || this.status !== 'playing') return;
    if (this.handTimer > 0 || this.charge < 35) return;

    this.charge = Math.max(0, this.charge - 35);
    this.handTimer = 2.2;
    this.handRaisesUsed += 1;
    soundEngine.playHandRaise();

    let stopped = false;
    let ignored = false;

    for (let r = this.playerRow; r <= this.playerRow + 2; r++) {
      const rowData = this.rows.get(r);
      if (!rowData || rowData.type !== 'road') continue;

      for (const v of rowData.vehicles) {
        if (Math.abs(v.x - this.visualX) > 22) continue;
        if (v.obeysHand) {
          stopped = true;
          this.bonusPoints += 5;
        } else {
          ignored = true;
        }
      }
    }

    this.score = this.maxRowReached * 10 + this.bonusPoints;

    if (stopped) {
      soundEngine.playRickshawBell();
      this.showToast(`${getRandomItem(HAND_RAISE_SHOUTS)} (+৫)`);
    } else if (ignored) {
      soundEngine.playBusHorn();
      this.showToast('বাস-লেগুনা হাতের পাত্তা দেয় না! 📣');
    } else {
      this.showToast(getRandomItem(HAND_RAISE_SHOUTS));
    }

    this.emitHud();
  }

  triggerGameOver(killerLabel, killerCategory, isManhole = false) {
    if (this.status === 'gameover') return;
    this.status = 'gameover';
    this.screenShake = 0.65;

    if (isManhole) soundEngine.playManholeFall();
    else soundEngine.playCrash();

    const finalScore = this.maxRowReached * 10 + this.bonusPoints;
    this.score = finalScore;

    const info = {
      score: finalScore,
      lanesCrossed: this.maxRowReached,
      handRaisesUsed: this.handRaisesUsed,
      killedBy: killerLabel,
      killerCategory,
      quote: getDeathQuote(killerCategory),
    };

    this.emitHud();
    setTimeout(() => {
      if (!this.disposed) this.callbacks.onGameOver?.(info);
    }, 450);
  }

  emitHud() {
    const nearbyEntities = [];
    for (let r = this.playerRow - 1; r <= this.playerRow + 5; r++) {
      const rowData = this.rows.get(r);
      if (!rowData || rowData.type !== 'road') continue;
      for (const v of rowData.vehicles) {
        if (Math.abs(v.x - this.visualX) < 20) {
          nearbyEntities.push({
            dx: (v.x - this.visualX) / 20,
            dRow: r - this.playerRow,
            type: v.type,
          });
        }
      }
    }

    this.callbacks.onHudUpdate?.({
      score: this.maxRowReached * 10 + this.bonusPoints,
      lanesCrossed: this.maxRowReached,
      charge: Math.round(this.charge),
      handActive: this.handTimer > 0,
      canRaiseHand: this.handTimer <= 0 && this.charge >= 35,
      mudActive: this.mudTimer > 0,
      landmark: this.currentLandmark,
      toastText: this.toastTimer > 0 ? this.toastText : '',
      paused: this.paused,
      nearbyEntities,
    });
  }

  loop(now) {
    if (this.disposed) return;
    this.animId = requestAnimationFrame(this.loop);

    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    if (!this.paused) {
      this.update(dt, now);
    }
    this.renderer.render(this.scene, this.camera);
  }

  update(dt, now) {
    const targetX = this.playerCol * TILE_X;
    const targetZ = -this.playerRow * LANE_Z;

    this.visualX += (targetX - this.visualX) * Math.min(1, dt * 18);
    this.visualZ += (targetZ - this.visualZ) * Math.min(1, dt * 18);

    const currentRowData = this.rows.get(this.playerRow);
    const baseY = currentRowData?.type === 'safe' ? 0.28 : 0.02;

    if (this.hopTimer > 0) {
      this.hopTimer = Math.max(0, this.hopTimer - dt);
      const hopArc = Math.sin((this.hopTimer / 0.16) * Math.PI) * 0.65;
      this.playerGroup.position.set(this.visualX, baseY + hopArc, this.visualZ);
    } else {
      this.playerGroup.position.set(this.visualX, baseY, this.visualZ);
    }

    // হাত দেখানো অ্যানিমেশন (ডান হাত ওপরে উঠবে!)
    const isHandActive = !this.demoMode && this.handTimer > 0;
    if (this.handTimer > 0) {
      this.handTimer = Math.max(0, this.handTimer - dt);
      this.rightArmPivot.rotation.x += (-Math.PI * 0.92 - this.rightArmPivot.rotation.x) * Math.min(1, dt * 16);
      this.handRing.visible = true;
      const s = 1 + Math.sin(now * 0.015) * 0.14;
      this.handRing.scale.set(s, s, 1);
    } else {
      const idleWave = this.demoMode && Math.sin(now * 0.002) > 0.72 ? -Math.PI * 0.8 : 0;
      this.rightArmPivot.rotation.x += (idleWave - this.rightArmPivot.rotation.x) * Math.min(1, dt * 10);
      this.handRing.visible = false;
      this.charge = Math.min(100, this.charge + dt * 11);
    }

    if (this.mudTimer > 0) this.mudTimer = Math.max(0, this.mudTimer - dt);
    if (this.toastTimer > 0) this.toastTimer = Math.max(0, this.toastTimer - dt);
    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 1.9);

    // বৃষ্টি প্লেয়ারের চারপাশে
    if (this.rainPoints.visible) {
      this.rainPoints.position.set(this.visualX, 0, this.visualZ - 10);
      const pos = this.rainPoints.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) - dt * 26;
        if (y < 0) y = 18;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }

    // প্রতিটি রোডের গাড়ি আপডেট, ব্রেকিং ও কলিশন চেক
    for (const rowData of this.rows.values()) {
      if (rowData.type !== 'road') continue;

      const laneZ = -rowData.row * LANE_Z;
      for (const puddle of rowData.puddles) {
        if (puddle.cooldown > 0) puddle.cooldown = Math.max(0, puddle.cooldown - dt);
      }

      const inHandZone =
        isHandActive && rowData.row >= this.playerRow && rowData.row <= this.playerRow + 2;

      for (const v of rowData.vehicles) {
        // হাত দেখালে সামনের রিকশা, সিএনজি ও প্রাইভেট কার ব্রেক ধরবে!
        const approachingPlayer =
          v.direction === 1
            ? v.x < this.visualX + 1.5 && v.x > this.visualX - 18
            : v.x > this.visualX - 1.5 && v.x < this.visualX + 18;

        // একই লেনে সামনের কোনো গাড়ি ব্রেক ধরলে পেছনের গাড়িও ব্রেক ধরবে (আসল ঢাকার জ্যাম!)
        const blockedAhead = rowData.vehicles.some((other) => {
          if (other === v) return false;
          const distAhead = (other.x - v.x) * v.direction;
          const minGap = v.halfL + other.halfL + 1.8;
          return distAhead > 0 && distAhead < minGap;
        });

        if ((inHandZone && v.obeysHand && approachingPlayer) || blockedAhead) {
          v.isBraking = true;
          v.currentSpeed += (0 - v.currentSpeed) * Math.min(1, dt * 12);
          v.brakeMat.color.set('#ff1e1e');
        } else {
          v.isBraking = false;
          const boost = inHandZone && !v.obeysHand ? 1.15 : 1.0;
          v.currentSpeed += (v.baseSpeed * boost - v.currentSpeed) * Math.min(1, dt * 5);
          v.brakeMat.color.set('#7f1d1d');
        }

        v.x += v.currentSpeed * v.direction * dt;

        if (v.direction === 1 && v.x > TRAFFIC_LIMIT_X) {
          v.x = -TRAFFIC_LIMIT_X;
          v.nearMissed = false;
        } else if (v.direction === -1 && v.x < -TRAFFIC_LIMIT_X) {
          v.x = TRAFFIC_LIMIT_X;
          v.nearMissed = false;
        }

        v.mesh.position.x = v.x;

        if (this.demoMode || this.status !== 'playing') continue;

        // কাদা-পানি ছিটা (বড় গাড়ি প্লেয়ারের পাশে দিয়ে কাদার ওপর গেলে!)
        if (v.canSplashMud && v.currentSpeed > 4.5 && Math.abs(rowData.row - this.playerRow) <= 1) {
          for (const puddle of rowData.puddles) {
            if (puddle.cooldown > 0) continue;
            if (Math.abs(v.x - puddle.x) < v.halfL + 1.1 && Math.abs(this.visualX - puddle.x) < 4.5) {
              puddle.cooldown = 3.5;
              this.mudTimer = 2.4;
              this.screenShake = 0.25;
              soundEngine.playMudSplash();
              this.showToast(getRandomItem(MUD_SPLASH_SHOUTS));
            }
          }
        }

        // কলিশন চেক
        const dz = Math.abs(this.visualZ - laneZ);
        const dx = Math.abs(this.visualX - v.x);

        if (dz < v.halfW + 0.4 && dx < v.halfL + 0.45) {
          this.triggerGameOver(v.label, v.type, false);
          return;
        }

        // নিয়ার-মিস বোনাস (+১৫)
        if (!v.nearMissed && dz < v.halfW + 0.45 && dx >= v.halfL + 0.45 && dx < v.halfL + 1.7 && v.currentSpeed > 4) {
          v.nearMissed = true;
          this.bonusPoints += 15;
          this.score = this.maxRowReached * 10 + this.bonusPoints;
          soundEngine.playMilestone();
          this.showToast('⚡ একটুর জন্য বাঁচলা! +১৫');
        }
      }
    }

    // স্মুথ 3D থার্ড-পার্সন ক্যামেরা ফলো
    const shakeX = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;
    const shakeY = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;

    const camTargetX = this.demoMode ? Math.sin(now * 0.0005) * 3.0 : this.visualX * 0.55;
    const camTargetZ = this.visualZ + 11.4;

    this.camera.position.x += (camTargetX + shakeX - this.camera.position.x) * Math.min(1, dt * 6);
    this.camera.position.y += (7.6 + shakeY - this.camera.position.y) * Math.min(1, dt * 6);
    this.camera.position.z += (camTargetZ - this.camera.position.z) * Math.min(1, dt * 6);
    this.camera.lookAt(camTargetX * 0.55, 1.1, this.visualZ - 14);

    if (now - this.lastHudSync > 95) {
      this.lastHudSync = now;
      this.emitHud();
    }
  }

  handleResize() {
    if (!this.container || this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.animId);
    window.removeEventListener('resize', this.handleResize);
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}