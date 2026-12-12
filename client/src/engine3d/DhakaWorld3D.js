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
  createRoadTexture,
  createSignboardTexture,
} from './dhakaTextures';

const MAIN_ROAD_LANES = [-4.0, -1.0, 2.0]; // ৩টি মেইন লেন (বাম, মাঝ, ডান)
const ROAD_MIN_X = -5.6;
const ROAD_MAX_X = 3.2;
const CHUNK_LEN = 26;
const CHUNK_COUNT = 7;

const SHOP_SIGNS = [
  { text: 'মামার টং চা', bg: '#581c87' },
  { text: 'হোটেল নিরালা', bg: '#991b1b' },
  { text: 'বিকাশ এজেন্ট', bg: '#be185d' },
  { text: 'মায়ের দোয়া ফার্মেসি', bg: '#065f46' },
  { text: '১০০% পাশ কোচিং', bg: '#1e3a8a' },
  { text: 'ভাই ভাই সেলুন', bg: '#0f766e' },
];

export class DhakaWorld3D {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.disposed = false;

    this.demoMode = true;
    this.paused = false;
    this.theme = 'day';
    this.avatar = 'rickshaw'; // 'rickshaw' | 'pedestrian'

    this.keys = { left: false, right: false, up: false, down: false };
    this.touchDir = 0;

    this.initRendererAndScene();
    this.initTextures();
    this.buildStaticGround();
    this.buildEnvironmentChunks();
    this.buildPlayerRig();
    this.buildRainParticles();

    this.vehicles = [];
    this.hazards = [];
    this.oppositeVehicles = [];

    this.resetGameState(true);
    this.spawnInitialTraffic();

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
    this.scene.fog = new THREE.Fog('#b9d9eb', 38, 138);

    // একদম Baper Rasta স্টাইল থার্ড-পার্সন স্ট্রিট ক্যামেরা!
    this.camera = new THREE.PerspectiveCamera(58, w / h, 0.2, 180);
    this.camera.position.set(-1.0, 4.3, 8.6);
    this.camera.lookAt(-0.8, 2.0, -24);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);

    // আলো: দিনের উজ্জ্বল ঢাকার রোদ
    this.hemiLight = new THREE.HemisphereLight('#ffffff', '#6b7280', 1.15);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#fff7ed', 1.45);
    this.sunLight.position.set(18, 32, 14);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 90;
    this.sunLight.shadow.camera.left = -22;
    this.sunLight.shadow.camera.right = 22;
    this.sunLight.shadow.camera.top = 25;
    this.sunLight.shadow.camera.bottom = -25;
    this.scene.add(this.sunLight);
  }

  initTextures() {
    this.textures = {
      road: createRoadTexture(),
      oppRoad: createRoadTexture(),
      footpath: createFootpathTexture(),
      curb: createCurbTexture(),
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
  }

  buildStaticGround() {
    const worldLen = 190;

    // মেইন ৩-লেন ঢাকার রাস্তা (x = -6.0 থেকে +3.6)
    const roadMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(9.8, worldLen),
      new THREE.MeshStandardMaterial({ map: this.textures.road, roughness: 0.9 })
    );
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.set(-1.1, 0, -68);
    roadMesh.receiveShadow = true;
    this.scene.add(roadMesh);

    // ডান পাশের উল্টো লেনের রাস্তা (ডিভাইডারের ওপারে, x = +5.2 থেকে +13.2)
    const oppRoad = new THREE.Mesh(
      new THREE.PlaneGeometry(8.2, worldLen),
      new THREE.MeshStandardMaterial({ map: this.textures.oppRoad, roughness: 0.9 })
    );
    oppRoad.rotation.x = -Math.PI / 2;
    oppRoad.position.set(9.3, 0, -68);
    oppRoad.receiveShadow = true;
    this.scene.add(oppRoad);

    // বাম পাশের ইটের টাইলস-করা ঢাকার ফুটপাত
    const leftFootpath = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.28, worldLen),
      new THREE.MeshStandardMaterial({ map: this.textures.footpath, roughness: 0.95 })
    );
    leftFootpath.position.set(-8.8, 0.14, -68);
    leftFootpath.receiveShadow = true;
    this.scene.add(leftFootpath);

    // বাম ফুটপাতের হলুদ-কালো কার্ব এজ
    const leftCurb = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.3, worldLen),
      new THREE.MeshStandardMaterial({ map: this.textures.curb, roughness: 0.85 })
    );
    leftCurb.position.set(-6.05, 0.15, -68);
    this.scene.add(leftCurb);

    // মাঝের হলুদ-কালো রোড ডিভাইডার আইল্যান্ড
    const median = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.36, worldLen),
      new THREE.MeshStandardMaterial({ map: this.textures.curb, roughness: 0.85 })
    );
    median.position.set(4.5, 0.18, -68);
    median.receiveShadow = true;
    this.scene.add(median);

    // ডান পাশের ফুটপাত
    const rightFootpath = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 0.28, worldLen),
      new THREE.MeshStandardMaterial({ map: this.textures.footpath, roughness: 0.95 })
    );
    rightFootpath.position.set(15.8, 0.14, -68);
    this.scene.add(rightFootpath);

    // মাথার ওপর চলমান ঢাকার মেট্রো রেল ভায়াডাক্ট (MRT-6)!
    const viaduct = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 1.35, worldLen),
      new THREE.MeshStandardMaterial({ color: '#d6d3cd', roughness: 0.85 })
    );
    viaduct.position.set(4.5, 9.2, -68);
    viaduct.castShadow = true;
    this.scene.add(viaduct);

    // মেট্রো রেলের সাইড রেলিং
    const railMat = new THREE.MeshStandardMaterial({ color: '#9ca3af', roughness: 0.7 });
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.8, worldLen), railMat);
    railL.position.set(2.4, 10.2, -68);
    this.scene.add(railL);
    const railR = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.8, worldLen), railMat);
    railR.position.set(6.6, 10.2, -68);
    this.scene.add(railR);
  }

  createEnvironmentChunk(index) {
    const group = new THREE.Group();
    const bMatL = new THREE.MeshStandardMaterial({
      map: this.textures.buildings[index % this.textures.buildings.length],
      roughness: 0.9,
    });
    const bMatR = new THREE.MeshStandardMaterial({
      map: this.textures.buildings[(index + 1) % this.textures.buildings.length],
      roughness: 0.9,
    });

    // বাম পাশের বহুতল ঢাকার বিল্ডিং (২টি ব্লক প্রতি চাংকে)
    const hL1 = 11 + (index % 3) * 3;
    const bL1 = new THREE.Mesh(new THREE.BoxGeometry(7, hL1, CHUNK_LEN * 0.48), bMatL);
    bL1.position.set(-14.6, hL1 / 2, -CHUNK_LEN * 0.25);
    bL1.castShadow = true;
    group.add(bL1);

    const hL2 = 13 + ((index + 1) % 3) * 2.5;
    const bL2 = new THREE.Mesh(new THREE.BoxGeometry(7, hL2, CHUNK_LEN * 0.48), bMatR);
    bL2.position.set(-14.6, hL2 / 2, CHUNK_LEN * 0.25);
    bL2.castShadow = true;
    group.add(bL2);

    // বাম পাশের দোকানের রঙিন শামিয়ানা (নীল ও লাল) + বাংলা সাইনবোর্ড
    const awningColors = ['#1d4ed8', '#dc2626', '#047857'];
    for (let i = 0; i < 2; i++) {
      const zPos = i === 0 ? -6.5 : 6.5;
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.14, 9.5),
        new THREE.MeshStandardMaterial({ color: awningColors[(index + i) % awningColors.length] })
      );
      awning.position.set(-9.9, 3.0, zPos);
      awning.rotation.z = -0.25;
      group.add(awning);

      // দোকানের বাংলা সাইনবোর্ড
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 1.3, 4.2),
        new THREE.MeshStandardMaterial({
          map: this.textures.signs[(index * 2 + i) % this.textures.signs.length],
        })
      );
      sign.position.set(-11.0, 3.9, zPos);
      group.add(sign);
    }

    // ফুটপাতে হলুদ ছাতাওয়ালা ফুচকা/ফলের দোকান (মাঝেমধ্যে)
    if (index % 2 === 0) {
      const stall = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 1.1, 2.0),
        new THREE.MeshStandardMaterial({ color: '#78350f' })
      );
      stall.position.set(-7.2, 0.8, 0);
      group.add(stall);

      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6),
        new THREE.MeshStandardMaterial({ color: '#334155' })
      );
      pole.position.set(-7.2, 2.0, 0);
      group.add(pole);

      const umbrella = new THREE.Mesh(
        new THREE.ConeGeometry(1.5, 0.65, 8),
        new THREE.MeshStandardMaterial({ color: '#facc15' })
      );
      umbrella.position.set(-7.2, 3.3, 0);
      group.add(umbrella);
    }

    // ডান পাশের লাল ইটের বহুতল ঢাকার বিল্ডিং
    const hR1 = 12 + ((index + 2) % 3) * 3;
    const bR1 = new THREE.Mesh(new THREE.BoxGeometry(7, hR1, CHUNK_LEN * 0.48), bMatR);
    bR1.position.set(21.4, hR1 / 2, -CHUNK_LEN * 0.25);
    group.add(bR1);

    const hR2 = 10 + (index % 3) * 3;
    const bR2 = new THREE.Mesh(new THREE.BoxGeometry(7, hR2, CHUNK_LEN * 0.48), bMatL);
    bR2.position.set(21.4, hR2 / 2, CHUNK_LEN * 0.25);
    group.add(bR2);

    // মেট্রো রেলের বিশাল কংক্রিট পিলার + রঙিন পোস্টার ব্যানার!
    const pillar = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 8.6, 1.55),
      new THREE.MeshStandardMaterial({ color: '#d1d5db', roughness: 0.85 })
    );
    pillar.position.set(4.5, 4.5, 0);
    pillar.castShadow = true;
    group.add(pillar);

    // পিলারের গায়ে পোস্টার ব্যানার
    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(1.52, 3.6, 1.62),
      new THREE.MeshStandardMaterial({
        map: this.textures.banners[index % this.textures.banners.length],
      })
    );
    banner.position.set(4.5, 4.1, 0);
    group.add(banner);

    // ডিভাইডারের ওপর সারি সারি সবুজ গুল্ম/গাছ (স্ক্রিনশটের মতো)
    const bushMat = new THREE.MeshStandardMaterial({ color: '#2e6f28', roughness: 0.9 });
    for (let bz = -10; bz <= 10; bz += 4.2) {
      if (Math.abs(bz) < 2) continue;
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), bushMat);
      bush.scale.set(1.1, 0.72, 1.1);
      bush.position.set(4.5, 0.56, bz);
      group.add(bush);
    }

    // বাম পাশে রাস্তার ইলেকট্রিক পোল ও ঝুলন্ত কালো বিদ্যুতের তার!
    const ePole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 7.8, 8),
      new THREE.MeshStandardMaterial({ color: '#64748b' })
    );
    ePole.position.set(-6.35, 3.9, 4);
    group.add(ePole);

    const wireMat = new THREE.LineBasicMaterial({ color: '#111827' });
    for (let wIdx = 0; wIdx < 3; wIdx++) {
      const yBase = 6.2 + wIdx * 0.45;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-6.35, yBase, 4),
        new THREE.Vector3(4.5, yBase - 0.9, 4),
        new THREE.Vector3(16.0, yBase, 4)
      );
      const wireGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(12));
      group.add(new THREE.Line(wireGeo, wireMat));
    }

    return group;
  }

  buildEnvironmentChunks() {
    this.chunks = [];
    for (let i = 0; i < CHUNK_COUNT; i++) {
      const chunk = this.createEnvironmentChunk(i);
      chunk.position.z = 16 - i * CHUNK_LEN;
      this.scene.add(chunk);
      this.chunks.push(chunk);
    }
  }

  // প্লেয়ারের 3D রিকশা + 3D পথচারী মডেল
  buildPlayerRig() {
    this.playerGroup = new THREE.Group();

    // ১. 3D রঙিন ঢাকাইয়া রিকশা (ডিফল্ট — স্ক্রিনশটের মতো!)
    this.rickshawMesh = new THREE.Group();

    const bodyBox = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 1.25, 1.65),
      new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.6 })
    );
    bodyBox.position.set(0, 1.05, 0.25);
    bodyBox.castShadow = true;
    this.rickshawMesh.add(bodyBox);

    // পেছনের রিকশা-আর্ট প্যানেল
    const artPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(1.48, 1.18),
      new THREE.MeshStandardMaterial({ map: this.textures.rickshawArt })
    );
    artPlate.position.set(0, 1.05, 1.09);
    this.rickshawMesh.add(artPlate);

    // রঙিন ছাদ/হুড
    const hood = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 0.26, 1.75),
      new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.5 })
    );
    hood.position.set(0, 1.75, 0.25);
    hood.castShadow = true;
    this.rickshawMesh.add(hood);

    // রিকশাওয়ালা মামা (সামনে বসে প্যাডেল মারছে)
    const driverBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.72, 0.4),
      new THREE.MeshStandardMaterial({ color: '#0284c7' })
    );
    driverBody.position.set(0, 1.25, -0.95);
    this.rickshawMesh.add(driverBody);

    const driverHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 12, 12),
      new THREE.MeshStandardMaterial({ color: '#d9a074' })
    );
    driverHead.position.set(0, 1.82, -0.95);
    this.rickshawMesh.add(driverHead);

    // ৩টি চাকা
    const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.14, 14);
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#111827' });
    [
      [-0.82, 0.42, 0.45],
      [0.82, 0.42, 0.45],
      [0, 0.42, -1.35],
    ].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, wy, wz);
      this.rickshawMesh.add(w);
    });

    this.playerGroup.add(this.rickshawMesh);

    // ২. 3D পথচারী ক্যারেক্টার (অপশনাল সুইচ)
    this.pedestrianMesh = new THREE.Group();
    const legs = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.85, 0.35),
      new THREE.MeshStandardMaterial({ color: '#1e293b' })
    );
    legs.position.set(0, 0.45, 0);
    this.pedestrianMesh.add(legs);

    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.82, 0.4),
      new THREE.MeshStandardMaterial({ color: '#0ea5e9' })
    );
    torso.position.set(0, 1.25, 0);
    torso.castShadow = true;
    this.pedestrianMesh.add(torso);

    const backpack = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.62, 0.22),
      new THREE.MeshStandardMaterial({ color: '#1e3a8a' })
    );
    backpack.position.set(0, 1.26, 0.28);
    this.pedestrianMesh.add(backpack);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 12, 12),
      new THREE.MeshStandardMaterial({ color: '#f3c19d' })
    );
    head.position.set(0, 1.9, 0);
    this.pedestrianMesh.add(head);

    this.pedestrianMesh.visible = false;
    this.playerGroup.add(this.pedestrianMesh);

    // "হাত দেখাও / ব্রেক লাগা!" অরা রিং
    this.handRing = new THREE.Mesh(
      new THREE.RingGeometry(1.4, 1.85, 32),
      new THREE.MeshBasicMaterial({
        color: '#facc15',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
      })
    );
    this.handRing.rotation.x = -Math.PI / 2;
    this.handRing.position.y = 0.08;
    this.handRing.visible = false;
    this.playerGroup.add(this.handRing);

    this.scene.add(this.playerGroup);
  }

  buildRainParticles() {
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 34;
      positions[i * 3 + 1] = Math.random() * 18;
      positions[i * 3 + 2] = -Math.random() * 65 + 10;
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
    let halfW = 0.9;
    let halfL = 1.6;
    let label = 'সিএনজি অটোরিকশা';
    let obeysHand = true;

    if (type === 'bus') {
      const busTex = getRandomItem(this.textures.buses);
      const busIdx = this.textures.buses.indexOf(busTex);
      label = BUS_NAMES[busIdx] || 'তুরাগ বাস';
      obeysHand = false;
      halfW = 1.25;
      halfL = 3.5;

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 2.75, 7.0),
        new THREE.MeshStandardMaterial({ map: busTex, roughness: 0.6 })
      );
      body.position.y = 1.65;
      body.castShadow = true;
      group.add(body);
    } else if (type === 'leguna') {
      label = 'লেগুনা';
      obeysHand = false;
      halfW = 1.0;
      halfL = 2.1;

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.95, 1.95, 4.1),
        new THREE.MeshStandardMaterial({ color: colorHex || '#0ea5e9', roughness: 0.65 })
      );
      body.position.y = 1.25;
      body.castShadow = true;
      group.add(body);

      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(1.85, 0.16, 3.6),
        new THREE.MeshStandardMaterial({ color: '#e2e8f0' })
      );
      roof.position.y = 2.3;
      group.add(roof);
    } else if (type === 'cng') {
      label = 'সিএনজি অটোরিকশা';
      obeysHand = true;
      halfW = 0.85;
      halfL = 1.45;

      const lower = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 1.0, 2.7),
        new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.5 })
      );
      lower.position.y = 0.72;
      lower.castShadow = true;
      group.add(lower);

      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(1.52, 0.72, 2.1),
        new THREE.MeshStandardMaterial({ color: '#1f2937' })
      );
      canopy.position.set(0, 1.55, 0.15);
      group.add(canopy);
    } else if (type === 'wrongBike') {
      label = 'উল্টো বাইক';
      obeysHand = false;
      halfW = 0.52;
      halfL = 1.05;

      const bike = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.75, 2.0),
        new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.4 })
      );
      bike.position.y = 0.6;
      bike.castShadow = true;
      group.add(bike);

      const rider = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.8, 0.45),
        new THREE.MeshStandardMaterial({ color: '#111827' })
      );
      rider.position.set(0, 1.35, 0.1);
      group.add(rider);

      const helmet = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 10, 10),
        new THREE.MeshStandardMaterial({ color: '#facc15' })
      );
      helmet.position.set(0, 1.92, 0.08);
      group.add(helmet);

      // উল্টো বাইকের উজ্জ্বল সাদা হেডলাইট (প্লেয়ারের দিকে মুখ করা)
      const hl = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 8, 8),
        new THREE.MeshBasicMaterial({ color: '#fef08a' })
      );
      hl.position.set(0, 0.9, 1.05);
      group.add(hl);
    } else {
      label = 'প্রাইভেট কার';
      obeysHand = true;
      halfW = 0.98;
      halfL = 2.0;

      const base = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 0.75, 3.9),
        new THREE.MeshStandardMaterial({ color: colorHex || '#e2e8f0', roughness: 0.4 })
      );
      base.position.y = 0.62;
      base.castShadow = true;
      group.add(base);

      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(1.68, 0.65, 2.1),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.2 })
      );
      cabin.position.set(0, 1.28, 0.1);
      group.add(cabin);
    }

    // পেছনের ব্রেক লাইট (হাত দেখালে লাল জ্বলে উঠবে!)
    const brakeMat = new THREE.MeshBasicMaterial({ color: '#7f1d1d' });
    const brakeL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.08), brakeMat);
    brakeL.position.set(-halfW * 0.65, 0.85, halfL + 0.04);
    const brakeR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.08), brakeMat);
    brakeR.position.set(halfW * 0.65, 0.85, halfL + 0.04);
    group.add(brakeL, brakeR);

    return { group, halfW, halfL, label, obeysHand, brakeMat };
  }

  createManholeMesh() {
    const group = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.92, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: '#3f3f46' })
    );
    ring.position.y = 0.04;
    group.add(ring);

    const hole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.7, 0.7, 0.1, 16),
      new THREE.MeshBasicMaterial({ color: '#050505' })
    );
    hole.position.y = 0.05;
    group.add(hole);

    // ঢাকার আইকনিক গাছের ডাল + লাল কাপড়!
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.06, 1.8, 6),
      new THREE.MeshStandardMaterial({ color: '#78350f' })
    );
    stick.position.set(0, 0.9, 0);
    stick.rotation.z = -0.14;
    group.add(stick);

    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.38, 0.05),
      new THREE.MeshStandardMaterial({ color: '#dc2626' })
    );
    flag.position.set(0.36, 1.62, 0);
    group.add(flag);

    return group;
  }

  createPuddleMesh() {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.35, 1.35, 0.04, 18),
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

  clearDynamicEntities() {
    for (const v of this.vehicles) this.scene.remove(v.mesh);
    for (const h of this.hazards) this.scene.remove(h.mesh);
    for (const o of this.oppositeVehicles) this.scene.remove(o.mesh);
    this.vehicles = [];
    this.hazards = [];
    this.oppositeVehicles = [];
  }

  spawnVehicleAt(zPos) {
    const types = ['cng', 'car', 'leguna', 'bus', 'wrongBike'];
    const type = getRandomItem(types);
    const laneX = getRandomItem(MAIN_ROAD_LANES);
    const colors = ['#e2e8f0', '#38bdf8', '#f97316', '#94a3b8'];

    const built = this.createTrafficMesh(type, getRandomItem(colors));
    built.group.position.set(laneX, 0, zPos);
    this.scene.add(built.group);

    // উল্টো বাইক সরাসরি প্লেয়ারের দিকে ছুটে আসবে, বাকিরা সামনের দিকে চলবে (তুলনামূলক কম স্পিডে)
    const speed =
      type === 'wrongBike'
        ? 14 + Math.random() * 5
        : type === 'bus'
          ? 7 + Math.random() * 3
          : 5 + Math.random() * 3.5;

    this.vehicles.push({
      mesh: built.group,
      brakeMat: built.brakeMat,
      type,
      label: built.label,
      obeysHand: built.obeysHand,
      halfW: built.halfW,
      halfL: built.halfL,
      baseSpeed: speed,
      currentSpeed: speed,
      isOncoming: type === 'wrongBike',
      nearMissed: false,
    });
  }

  spawnHazardAt(zPos) {
    const isManhole = Math.random() < 0.55;
    const laneX = getRandomItem(MAIN_ROAD_LANES) + (Math.random() - 0.5) * 0.6;
    const mesh = isManhole ? this.createManholeMesh() : this.createPuddleMesh();
    mesh.position.set(laneX, 0, zPos);
    this.scene.add(mesh);

    this.hazards.push({
      mesh,
      kind: isManhole ? 'manhole' : 'puddle',
      radius: isManhole ? 0.85 : 1.35,
      triggered: false,
    });
  }

  spawnInitialTraffic() {
    this.clearDynamicEntities();
    for (let i = 0; i < 9; i++) {
      this.spawnVehicleAt(-24 - i * 16);
    }
    for (let i = 0; i < 4; i++) {
      this.spawnHazardAt(-32 - i * 32);
    }
    // ডিভাইডারের ওপারে (ডান রাস্তায়) বিপরীতমুখী সাজসজ্জা ট্রাফিক
    for (let i = 0; i < 5; i++) {
      const t = getRandomItem(['cng', 'car', 'wrongBike', 'bus']);
      const built = this.createTrafficMesh(t, '#f8fafc');
      built.group.position.set(7.2 + (i % 2) * 3.2, 0, -15 - i * 28);
      this.scene.add(built.group);
      this.oppositeVehicles.push({ mesh: built.group, speed: 12 + (i % 3) * 4 });
    }
  }

  resetGameState(demoMode = false) {
    this.demoMode = demoMode;
    this.paused = false;
    this.status = 'playing';

    this.playerX = -1.0;
    this.playerSpeed = 16.5;
    this.distanceMeters = 0;
    this.bonusPoints = 0;
    this.score = 0;
    this.handRaisesUsed = 0;
    this.charge = 100; // 0..100 (স্ক্রিনশটের ৯৮% চার্জ বার!)
    this.handTimer = 0;
    this.mudTimer = 0;
    this.screenShake = 0;
    this.lastLandmarkIdx = -1;
    this.currentLandmark = DHAKA_LANDMARKS[0];
    this.toastText = '';
    this.toastTimer = 0;

    this.playerGroup.position.set(this.playerX, 0, 0);
    this.playerGroup.rotation.set(0, 0, 0);
    this.handRing.visible = false;

    this.spawnInitialTraffic();
    this.emitHud();
  }

  setAvatar(avatar) {
    this.avatar = avatar;
    this.rickshawMesh.visible = avatar === 'rickshaw';
    this.pedestrianMesh.visible = avatar === 'pedestrian';
  }

  setTheme(theme) {
    this.theme = theme;
    if (theme === 'evening') {
      this.scene.background = new THREE.Color('#c26d48');
      this.scene.fog = new THREE.Fog('#b56343', 32, 125);
      this.sunLight.color.set('#fb923c');
      this.sunLight.intensity = 1.25;
      this.hemiLight.intensity = 0.85;
      this.rainPoints.visible = false;
    } else if (theme === 'rain') {
      this.scene.background = new THREE.Color('#475569');
      this.scene.fog = new THREE.Fog('#475569', 26, 108);
      this.sunLight.color.set('#cbd5e1');
      this.sunLight.intensity = 0.7;
      this.hemiLight.intensity = 0.75;
      this.rainPoints.visible = true;
    } else {
      this.scene.background = new THREE.Color('#8ec5e8');
      this.scene.fog = new THREE.Fog('#b9d9eb', 38, 138);
      this.sunLight.color.set('#fff7ed');
      this.sunLight.intensity = 1.45;
      this.hemiLight.intensity = 1.15;
      this.rainPoints.visible = false;
    }
  }

  setPaused(val) {
    this.paused = Boolean(val);
    this.emitHud();
  }

  setKey(name, pressed) {
    this.keys[name] = pressed;
  }

  setTouchSteer(dir) {
    this.touchDir = dir;
  }

  triggerHandRaise() {
    if (this.demoMode || this.paused || this.status !== 'playing') return;
    if (this.handTimer > 0 || this.charge < 35) return;

    this.charge = Math.max(0, this.charge - 35);
    this.handTimer = 2.0; // ২ সেকেন্ড অ্যাক্টিভ
    this.handRaisesUsed += 1;
    soundEngine.playHandRaise();

    let stopped = false;
    let ignored = false;

    for (const v of this.vehicles) {
      if (v.mesh.position.z < 2 && v.mesh.position.z > -42) {
        if (v.obeysHand) {
          stopped = true;
          this.bonusPoints += 10;
        } else {
          ignored = true;
        }
      }
    }

    if (stopped) {
      soundEngine.playRickshawBell();
      this.showToast(`${getRandomItem(HAND_RAISE_SHOUTS)} (+১০)`);
    } else if (ignored) {
      soundEngine.playBusHorn();
      this.showToast('বাস-লেগুনা হাতের পাত্তা দেয় না! 📣');
    } else {
      this.showToast(getRandomItem(HAND_RAISE_SHOUTS));
    }

    this.emitHud();
  }

  showToast(text) {
    this.toastText = text;
    this.toastTimer = 2.0;
  }

  triggerGameOver(killerLabel, killerCategory, isManhole = false) {
    if (this.status === 'gameover') return;
    this.status = 'gameover';
    this.screenShake = 0.6;

    if (isManhole) soundEngine.playManholeFall();
    else soundEngine.playCrash();

    const lanesCrossed = Math.floor(this.distanceMeters / 8);
    const finalScore = lanesCrossed * 10 + this.bonusPoints;
    this.score = finalScore;

    const info = {
      score: finalScore,
      lanesCrossed,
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
    const lanesCrossed = Math.floor(this.distanceMeters / 8);
    const nearbyEntities = this.vehicles
      .filter((v) => v.mesh.position.z < 12 && v.mesh.position.z > -52)
      .map((v) => ({
        dx: (v.mesh.position.x - this.playerX) / 10,
        dz: v.mesh.position.z / 52,
        type: v.type,
      }));

    this.callbacks.onHudUpdate?.({
      score: lanesCrossed * 10 + this.bonusPoints,
      lanesCrossed,
      speedKmh: Math.round(this.playerSpeed * 2.1),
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
    const difficultyBoost = this.demoMode ? 0 : Math.min(this.distanceMeters * 0.015, 11);

    // স্পিড কন্ট্রোল (W = বুস্ট, S = ব্রেক)
    let targetSpeed = 16.5 + difficultyBoost;
    if (!this.demoMode && this.status === 'playing') {
      if (this.keys.up) targetSpeed += 8.5;
      if (this.keys.down) targetSpeed = Math.max(9.5, targetSpeed - 7);
    } else if (this.status === 'gameover') {
      targetSpeed = 0;
    }

    this.playerSpeed += (targetSpeed - this.playerSpeed) * Math.min(1, dt * 5);

    // প্লেয়ার ডান-বাম মুভমেন্ট
    if (!this.demoMode && this.status === 'playing') {
      const steerInput = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0) + this.touchDir;
      const steerSpeed = 11.5;
      this.playerX = THREE.MathUtils.clamp(
        this.playerX + steerInput * steerSpeed * dt,
        ROAD_MIN_X,
        ROAD_MAX_X
      );

      this.playerGroup.position.x += (this.playerX - this.playerGroup.position.x) * Math.min(1, dt * 14);
      this.playerGroup.rotation.z = THREE.MathUtils.lerp(
        this.playerGroup.rotation.z,
        -steerInput * 0.09,
        Math.min(1, dt * 10)
      );
      // চলার হালকা ভাইব্রেশন
      this.playerGroup.position.y = Math.abs(Math.sin(now * 0.018)) * 0.06;

      this.distanceMeters += this.playerSpeed * dt * 0.55;

      // ল্যান্ডমার্ক আপডেট
      const lmIdx = Math.floor(this.distanceMeters / 120) % DHAKA_LANDMARKS.length;
      if (lmIdx !== this.lastLandmarkIdx) {
        this.lastLandmarkIdx = lmIdx;
        this.currentLandmark = DHAKA_LANDMARKS[lmIdx];
        if (this.distanceMeters > 20) {
          soundEngine.playMilestone();
          this.showToast(`📍 ${this.currentLandmark}`);
        }
      }
    } else if (this.demoMode) {
      // স্টার্ট স্ক্রিনে রিকশা নিজে নিজে স্মুথলি চলবে
      this.playerGroup.position.x = -1.0 + Math.sin(now * 0.001) * 1.4;
      this.playerGroup.position.y = Math.abs(Math.sin(now * 0.016)) * 0.05;
    }

    // টাইমার ও চার্জ রিফিল
    if (this.handTimer > 0) {
      this.handTimer = Math.max(0, this.handTimer - dt);
      this.handRing.visible = true;
      const s = 1 + Math.sin(now * 0.015) * 0.14;
      this.handRing.scale.set(s, s, 1);
    } else {
      this.handRing.visible = false;
      this.charge = Math.min(100, this.charge + dt * 9.5);
    }

    if (this.mudTimer > 0) this.mudTimer = Math.max(0, this.mudTimer - dt);
    if (this.toastTimer > 0) this.toastTimer = Math.max(0, this.toastTimer - dt);
    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 1.8);

    // রোড ও ফুটপাত টেক্সচার স্ক্রলিং
    const scrollDelta = this.playerSpeed * dt;
    this.textures.road.offset.y += scrollDelta * 0.072;
    this.textures.oppRoad.offset.y += scrollDelta * 0.072;
    this.textures.footpath.offset.y += scrollDelta * 0.135;
    this.textures.curb.offset.y += scrollDelta * 0.19;

    // বিল্ডিং ও মেট্রো পিলার চাংক রিসাইকেল
    for (const chunk of this.chunks) {
      chunk.position.z += scrollDelta;
      if (chunk.position.z > 24) {
        chunk.position.z -= CHUNK_COUNT * CHUNK_LEN;
      }
    }

    // বৃষ্টির অ্যানিমেশন
    if (this.rainPoints.visible) {
      const pos = this.rainPoints.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) - dt * 28;
        if (y < 0) y = 18;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }

    // ডিভাইডারের ওপারের বিপরীতমুখী ট্রাফিক
    for (const ov of this.oppositeVehicles) {
      ov.mesh.position.z += (this.playerSpeed + ov.speed) * dt;
      if (ov.mesh.position.z > 22) {
        ov.mesh.position.z = -125 - Math.random() * 35;
      }
    }

    // মেইন রোডের গাড়ি আপডেট ও কলিশন
    const isHandActive = !this.demoMode && this.handTimer > 0;
    const playerHalfW = this.avatar === 'rickshaw' ? 0.72 : 0.42;
    const playerHalfL = this.avatar === 'rickshaw' ? 1.15 : 0.45;

    for (const v of this.vehicles) {
      const nearPlayer = v.mesh.position.z < 2 && v.mesh.position.z > -42;

      if (isHandActive && nearPlayer && v.obeysHand) {
        v.currentSpeed += (0 - v.currentSpeed) * Math.min(1, dt * 8);
        v.brakeMat.color.set('#ff1e1e');
      } else {
        v.currentSpeed += (v.baseSpeed - v.currentSpeed) * Math.min(1, dt * 4);
        v.brakeMat.color.set('#7f1d1d');
      }

      const relSpeed = v.isOncoming
        ? this.playerSpeed + v.currentSpeed
        : Math.max(4, this.playerSpeed - v.currentSpeed);

      v.mesh.position.z += relSpeed * dt;

      if (v.mesh.position.z > 16) {
        v.mesh.position.z = -115 - Math.random() * 48;
        v.mesh.position.x = getRandomItem(MAIN_ROAD_LANES);
        v.nearMissed = false;
      }

      if (this.demoMode || this.status !== 'playing') continue;

      const dx = Math.abs(v.mesh.position.x - this.playerGroup.position.x);
      const dz = Math.abs(v.mesh.position.z - this.playerGroup.position.z);

      if (dx < v.halfW + playerHalfW - 0.14 && dz < v.halfL + playerHalfL - 0.2) {
        this.triggerGameOver(v.label, v.type, false);
        return;
      }

      // নিয়ার-মিস বোনাস (+১৫)
      if (
        !v.nearMissed &&
        dz < v.halfL + playerHalfL + 0.5 &&
        dx >= v.halfW + playerHalfW - 0.14 &&
        dx < v.halfW + playerHalfW + 0.9
      ) {
        v.nearMissed = true;
        this.bonusPoints += 15;
        soundEngine.playMilestone();
        this.showToast('⚡ একটুর জন্য বাঁচলা! +১৫');
      }
    }

    // ম্যানহোল ও কাদা-পানি আপডেট
    for (const h of this.hazards) {
      h.mesh.position.z += scrollDelta;
      if (h.mesh.position.z > 14) {
        h.mesh.position.z = -110 - Math.random() * 55;
        h.mesh.position.x = getRandomItem(MAIN_ROAD_LANES);
        h.triggered = false;
      }

      if (this.demoMode || this.status !== 'playing' || h.triggered) continue;

      const dist = Math.hypot(
        h.mesh.position.x - this.playerGroup.position.x,
        h.mesh.position.z - this.playerGroup.position.z
      );

      if (dist < h.radius + 0.55) {
        h.triggered = true;
        if (h.kind === 'manhole') {
          this.triggerGameOver('খোলা ম্যানহোল', 'manhole', true);
          return;
        } else {
          this.mudTimer = 2.4;
          this.screenShake = 0.25;
          soundEngine.playMudSplash();
          this.showToast(getRandomItem(MUD_SPLASH_SHOUTS));
        }
      }
    }

    // স্মুথ থার্ড-পার্সন ক্যামেরা ফলো + স্ক্রিন শেক
    const shakeX = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;
    const shakeY = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;
    this.camera.position.x +=
      (this.playerGroup.position.x * 0.52 - 0.5 + shakeX - this.camera.position.x) *
      Math.min(1, dt * 6);
    this.camera.position.y = 4.3 + shakeY;
    this.camera.lookAt(this.playerGroup.position.x * 0.35 - 0.4, 2.0, -24);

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