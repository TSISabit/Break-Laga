import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { canvas: c, ctx: c.getContext('2d') };
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}

// ১. ঢাকার পিচঢালা রাস্তা (সাদা ড্যাশ, হলুদ সাইড লাইন ও পিচের ফাটল)
export function createRoadTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);

  ctx.fillStyle = '#52575d';
  ctx.fillRect(0, 0, 512, 512);

  // পিচের হালকা গ্রেইন
  for (let i = 0; i < 1800; i++) {
    const x = (i * 73) % 512;
    const y = (i * 139) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.05)';
    ctx.fillRect(x, y, 3, 3);
  }

  // রাস্তায় চিরচেনা ছোট ফাটল
  ctx.strokeStyle = 'rgba(20, 22, 26, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(110, 80);
  ctx.lineTo(135, 118);
  ctx.lineTo(122, 160);
  ctx.moveTo(360, 280);
  ctx.lineTo(392, 315);
  ctx.lineTo(375, 355);
  ctx.stroke();

  // বাম ও ডান এজ হলুদ লাইন
  ctx.fillStyle = '#facc15';
  ctx.fillRect(10, 0, 8, 512);
  ctx.fillRect(494, 0, 8, 512);

  // ৩ লেনের সাদা ড্যাশ লাইন
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let y = 20; y < 512; y += 128) {
    ctx.fillRect(170, y, 10, 68);
    ctx.fillRect(336, y, 10, 68);
  }

  return finalizeTexture(canvas, 1, 14);
}

// ২. ঢাকার লালচে-ধূসর ইটের টাইলস ফুটপাত
export function createFootpathTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#474340';
  ctx.fillRect(0, 0, 256, 256);

  const brickW = 32;
  const brickH = 16;
  const colors = ['#7c4d42', '#6b5b53', '#8a5446', '#5e5a56', '#72493f'];

  for (let row = 0; row < 16; row++) {
    const offset = (row % 2) * (brickW / 2);
    for (let col = -1; col < 9; col++) {
      ctx.fillStyle = colors[(row * 7 + col * 3 + 10) % colors.length];
      ctx.fillRect(col * brickW + offset + 1, row * brickH + 1, brickW - 2, brickH - 2);
    }
  }

  return finalizeTexture(canvas, 2, 26);
}

// ৩. হলুদ-কালো রোড ডিভাইডার ও কার্ব স্ট্রাইপ
export function createCurbTexture() {
  const { canvas, ctx } = makeCanvas(256, 64);
  for (let x = 0; x < 256; x += 64) {
    ctx.fillStyle = (x / 64) % 2 === 0 ? '#facc15' : '#18181b';
    ctx.fillRect(x, 0, 64, 64);
  }
  return finalizeTexture(canvas, 1, 36);
}

// ৪. ঢাকার বহুতল বিল্ডিং (গ্রিলওয়ালা জানালা + নিচে পোস্টার-ভর্তি দোকানের শাটার)
export function createBuildingTexture(wallHex = '#b5634b', accentHex = '#f5f0e6') {
  const { canvas, ctx } = makeCanvas(256, 512);

  // উপরের তলার দেয়াল
  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, 256, 405);

  // তলার স্ল্যাব লাইন
  ctx.fillStyle = accentHex;
  for (let y = 95; y <= 385; y += 95) {
    ctx.fillRect(0, y, 256, 8);
  }

  // গ্রিলওয়ালা ঢাকার জানালা
  for (let floor = 0; floor < 4; floor++) {
    const wy = 22 + floor * 95;
    for (let col = 0; col < 3; col++) {
      const wx = 22 + col * 78;
      // সাদা ফ্রেম
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(wx - 3, wy - 3, 56, 56);
      // ভেতরের অন্ধকার কাঁচ
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(wx, wy, 50, 50);
      // জানালার গ্রিল
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wx + 25, wy);
      ctx.lineTo(wx + 25, wy + 50);
      ctx.moveTo(wx, wy + 25);
      ctx.lineTo(wx + 50, wy + 25);
      ctx.stroke();
    }
  }

  // নিচতলা: দোকানের শাটার + রঙিন পোস্টার
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 405, 256, 107);

  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  for (let y = 415; y < 512; y += 10) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  // দেয়ালে লাগানো রঙিন পোস্টার
  const posterColors = ['#ec4899', '#3b82f6', '#facc15', '#10b981', '#ffffff', '#f97316'];
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = posterColors[i % posterColors.length];
    const px = (i * 29) % 232;
    const py = 425 + ((i * 19) % 62);
    ctx.fillRect(px, py, 18, 22);
  }

  return finalizeTexture(canvas, 1, 1);
}

// ৫. দোকানের বাংলা সাইনবোর্ড
export function createSignboardTexture(title, bgHex = '#4c1d95', textHex = '#ffffff') {
  const { canvas, ctx } = makeCanvas(256, 96);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 96);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 246, 86);

  ctx.fillStyle = textHex;
  ctx.font = 'bold 34px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 128, 48);

  return finalizeTexture(canvas, 1, 1);
}

// ৬. মেট্রো রেল পিলারের রঙিন ব্যানার
export function createPillarBannerTexture(variant = 0) {
  const { canvas, ctx } = makeCanvas(128, 256);
  const palettes = [
    ['#f59e0b', '#046c4e', 'মেট্রো রেল'],
    ['#0284c7', '#facc15', 'ডিজিটাল ঢাকা'],
    ['#dc2626', '#fef08a', 'সাবধানে চলুন'],
  ];
  const [c1, c2, text] = palettes[variant % palettes.length];

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 90, 32, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(64, 90, 20, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 64, 185);

  return finalizeTexture(canvas, 1, 1);
}

// ৭. রিকশার পেছনের আইকনিক রঙিন রিকশা-আর্ট!
export function createRickshawArtTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);

  // লাল-হলুদ রঙিন ফ্রেম
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(10, 10, 236, 236);

  ctx.fillStyle = '#15803d';
  ctx.fillRect(20, 20, 216, 216);

  // উপরের টিনের প্লেট: "ব্রেক লাগা!"
  ctx.fillStyle = '#fde047';
  ctx.fillRect(32, 32, 192, 48);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 32, 192, 48);

  ctx.fillStyle = '#dc2626';
  ctx.font = 'bold 30px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ব্রেক লাগা!', 128, 66);

  // মাঝখানের আইকনিক রিকশা-আর্ট ফুল ও সূর্য
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(32, 92, 192, 92);

  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.arc(128, 138, 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ec4899';
  ctx.beginPath();
  ctx.arc(72, 138, 18, 0, Math.PI * 2);
  ctx.arc(184, 138, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(72, 138, 7, 0, Math.PI * 2);
  ctx.arc(184, 138, 7, 0, Math.PI * 2);
  ctx.fill();

  // নিচে "মায়ের দোয়া"
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(32, 194, 192, 34);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 20px "Hind Siliguri", sans-serif';
  ctx.fillText('★ মায়ের দোয়া ★', 128, 218);

  return finalizeTexture(canvas, 1, 1);
}

// ৮. ঢাকার লোকাল বাসের সাইড ও ব্যাক টেক্সচার
export function createBusTexture(busName = 'তুরাগ বাস', bodyColor = '#dc2626') {
  const { canvas, ctx } = makeCanvas(256, 128);
  ctx.fillStyle = bodyColor;
  ctx.fillRect(0, 0, 256, 128);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 74, 256, 14);

  // জানালার সারি
  ctx.fillStyle = '#0f172a';
  for (let x = 14; x < 235; x += 46) {
    ctx.fillRect(x, 18, 34, 42);
  }

  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 24px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(busName, 128, 114);

  return finalizeTexture(canvas, 1, 1);
}