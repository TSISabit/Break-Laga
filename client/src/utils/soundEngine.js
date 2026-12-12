class DhakaSoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(value) {
    this.muted = Boolean(value);
  }

  isMuted() {
    return this.muted;
  }

  // হাঁটার স্টেপ সাউন্ড
  playStep() {
    if (this.muted) return;
    const ctx = this.init();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.06);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  // "হাত দেখানো!" সুপারপাওয়ার সাউন্ড
  playHandRaise() {
    if (this.muted) return;
    const ctx = this.init();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = [520, 780];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.07);
      gain.gain.setValueAtTime(0.16, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.16);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.17);
    });
  }

  // ঢাকার লোকাল বাসের হাইড্রোলিক হর্ন (প্যাঁ-প্যাঁ!)
  playBusHorn() {
    if (this.muted) return;
    const ctx = this.init();
    if (!ctx) return;

    const now = ctx.currentTime;
    const tones = [235, 296]; // ডুয়াল টোন কর্কশ হর্ন
    tones.forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.setValueAtTime(0.08, now + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    });
  }

  // রিকশার টুং-টাং বেল
  playRickshawBell() {
    if (this.muted) return;
    const ctx = this.init();
    if (!ctx) return;

    const now = ctx.currentTime;
    [0, 0.09].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2150, now + offset);
      osc.frequency.exponentialRampToValueAtTime(1850, now + offset + 0.08);

      gain.gain.setValueAtTime(0.11, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.13);
    });
  }

  // কাদা-পানি ছিটার সাউন্ড (ফিল্টার্ড হোয়াইট নয়েজ)
  playMudSplash() {
    if (this.muted) return;
    const ctx = this.init();
    if (!ctx) return;

    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.28;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.4));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(260, now + 0.25);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.27);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  // ম্যানহোলে পড়ে যাওয়ার সাউন্ড
  playManholeFall() {
    if (this.muted) return;
    const ctx = this.init();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.55);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  // গাড়ির সাথে ধাক্কা + ব্রেক স্ক্রিচ
  playCrash() {
    if (this.muted) return;
    const ctx = this.init();
    if (!ctx) return;

    const now = ctx.currentTime;

    // ব্রেক স্ক্রিচ
    const screech = ctx.createOscillator();
    const sGain = ctx.createGain();
    screech.type = 'sawtooth';
    screech.frequency.setValueAtTime(1100, now);
    screech.frequency.exponentialRampToValueAtTime(320, now + 0.22);
    sGain.gain.setValueAtTime(0.14, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    screech.connect(sGain);
    sGain.connect(ctx.destination);
    screech.start(now);
    screech.stop(now + 0.25);

    // ধাক্কার থাড সাউন্ড
    const thud = ctx.createOscillator();
    const tGain = ctx.createGain();
    thud.type = 'square';
    thud.frequency.setValueAtTime(140, now + 0.05);
    thud.frequency.exponentialRampToValueAtTime(38, now + 0.35);
    tGain.gain.setValueAtTime(0.24, now + 0.05);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    thud.connect(tGain);
    tGain.connect(ctx.destination);
    thud.start(now + 0.05);
    thud.stop(now + 0.4);
  }

  // নতুন এলাকা (যেমন ফার্মগেট/মিরপুর ১০) পার হওয়ার চাইল্ড সাউন্ড
  playMilestone() {
    if (this.muted) return;
    const ctx = this.init();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.14, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.22);
    });
  }
}

export const soundEngine = new DhakaSoundEngine();