// Procedural Web Audio soundscape for Vellum Key: bronze salt-bell harmonics,
// harbor rain & surf bed, wooden footsteps, brass tumblers, kettle hiss, and
// lighthouse ignition chord. Safely unlocks only after user gesture.

export class HarborAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.ambientGain = null;
    this.ambientFilter = null;
    this.muted = false;
    this.started = false;
  }

  unlock() {
    if (this.muted) return;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.34;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (!this.started) {
        this.started = true;
        this._startAmbience();
      }
    } catch {
      // Headless or audio-restricted environments continue silently.
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.34, this.ctx.currentTime, 0.05);
    }
    return this.muted;
  }

  setRoomTone(roomId) {
    if (!this.ambientFilter || !this.ambientGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    const freqMap = { pier: 680, parlor: 260, belfry: 920, vault: 340 };
    const gainMap = { pier: 0.14, parlor: 0.06, belfry: 0.16, vault: 0.10 };
    this.ambientFilter.frequency.setTargetAtTime(freqMap[roomId] ?? 500, now, 0.35);
    this.ambientGain.gain.setTargetAtTime(gainMap[roomId] ?? 0.1, now, 0.35);
  }

  _startAmbience() {
    if (!this.ctx || !this.master) return;
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.03 * white) / 1.03;
      data[i] = last * 2.2;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 640;
    filter.Q.value = 0.7;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.12;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    noise.start();
    this.ambientFilter = filter;
    this.ambientGain = gain;
  }

  playStep(surface = 'stone') {
    if (this.muted || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    const base = surface === 'wood' ? 115 : surface === 'water' ? 180 : 145;
    osc.frequency.setValueAtTime(base + Math.random() * 22, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.065);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  playClick(pitch = 520) {
    if (this.muted || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.62, now + 0.06);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  playBell(noteName = 'ebb') {
    if (this.muted || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const rootMap = { ebb: 261.63, slack: 349.23, flood: 440.0, pier: 196.0 };
    const root = rootMap[noteName] ?? 261.63;
    // Bronze bell inharmonic partials (hum, prime, minor third, fifth, nominal)
    const partials = [
      { mult: 0.5, amp: 0.20, decay: 2.3 },
      { mult: 1.0, amp: 0.34, decay: 1.9 },
      { mult: 1.183, amp: 0.18, decay: 1.3 },
      { mult: 1.506, amp: 0.14, decay: 1.1 },
      { mult: 2.0, amp: 0.16, decay: 0.9 },
      { mult: 2.756, amp: 0.07, decay: 0.55 },
    ];
    for (const p of partials) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(root * p.mult, now);
      gain.gain.setValueAtTime(p.amp * 0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + p.decay);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    }
  }

  playBrassTumbler() {
    if (this.muted || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240 + i * 130, t);
      osc.frequency.exponentialRampToValueAtTime(95, t + 0.05);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.06);
    }
  }

  playSteamReveal() {
    if (this.muted || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const freqs = [392, 493.88, 587.33];
    freqs.forEach((f, idx) => {
      const t = now + idx * 0.09;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  playUnlockChord() {
    if (this.muted || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const notes = [261.63, 329.63, 392.0, 523.25];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.08;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.95);
    });
  }

  playBeaconClimax() {
    if (this.muted || !this.ctx || !this.master) return;
    this.playBell('ebb');
    setTimeout(() => this.playBell('flood'), 260);
    setTimeout(() => this.playBell('slack'), 520);
    setTimeout(() => this.playUnlockChord(), 780);
  }
}
