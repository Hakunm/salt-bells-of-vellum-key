// Procedural Web Audio soundscape: inharmonic bronze salt-bell partials,
// storm surf bed, footsteps, brass tumblers, steam reveal, and beacon climax.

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
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        this.ctx = new Ctx();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.34;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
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
    const freq = { pier: 680, parlor: 260, belfry: 920, vault: 340 }[roomId] ?? 500;
    const vol = { pier: 0.14, parlor: 0.06, belfry: 0.16, vault: 0.10 }[roomId] ?? 0.1;
    this.ambientFilter.frequency.setTargetAtTime(freq, now, 0.35);
    this.ambientGain.gain.setTargetAtTime(vol, now, 0.35);
  }

  _startAmbience() {
    if (!this.ctx || !this.master) return;
    const sr = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, sr * 3, sr);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      last = (last + 0.03 * (Math.random() * 2 - 1)) / 1.03;
      data[i] = last * 2.2;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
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

  _tone(type, f0, f1, dur, amp, delay = 0) {
    if (this.muted || !this.ctx || !this.master) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) osc.frequency.exponentialRampToValueAtTime(f1, t + dur);
    gain.gain.setValueAtTime(amp, t);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  }

  playStep(surface = 'stone') {
    const base = surface === 'wood' ? 115 : surface === 'water' ? 180 : 145;
    this._tone('triangle', base + Math.random() * 22, 48, 0.068, 0.08);
  }

  playClick(pitch = 520) {
    this._tone('sine', pitch, pitch * 0.62, 0.062, 0.11);
  }

  playBell(noteName = 'ebb') {
    const root = { ebb: 261.63, slack: 349.23, flood: 440.0, pier: 196.0 }[noteName] ?? 261.63;
    const partials = [[0.5, 0.20, 2.3], [1.0, 0.34, 1.9], [1.183, 0.18, 1.3], [1.506, 0.14, 1.1], [2.0, 0.16, 0.9], [2.756, 0.07, 0.55]];
    for (const [m, a, d] of partials) this._tone('sine', root * m, root * m, d, a * 0.45);
  }

  playBrassTumbler() {
    this._tone('sawtooth', 240, 95, 0.052, 0.09, 0);
    this._tone('sawtooth', 370, 95, 0.052, 0.09, 0.055);
  }

  playSteamReveal() {
    [392, 493.88, 587.33].forEach((f, i) => this._tone('triangle', f, f, 0.45, 0.12, i * 0.09));
  }

  playUnlockChord() {
    [261.63, 329.63, 392.0, 523.25].forEach((f, i) => this._tone('triangle', f, f, 0.9, 0.14, i * 0.08));
  }

  playBeaconClimax() {
    if (this.muted || !this.ctx || !this.master) return;
    this.playBell('ebb');
    setTimeout(() => this.playBell('flood'), 260);
    setTimeout(() => this.playBell('slack'), 520);
    setTimeout(() => this.playUnlockChord(), 780);
  }
}
