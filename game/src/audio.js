// Synthesized WebAudio sound effects — no audio files, everything is generated.
// M toggles mute. The audio context is created lazily on the first user gesture
// so browsers never block it.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  _noise(dur, vol, lowpass) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  // Short bright blip when a star shard is collected; pitch climbs with the combo.
  pickup(combo) {
    this.ensure();
    this._tone(620 + combo * 90, 0.12, 'sine', 0.5, 940 + combo * 120);
  }

  // Quick zap when a pulse bolt is fired.
  shoot() {
    this.ensure();
    this._tone(880, 0.09, 'square', 0.16, 220);
  }

  // Crunchy noise burst when something explodes.
  explosion(big) {
    this.ensure();
    this._noise(big ? 0.5 : 0.28, big ? 0.7 : 0.45, big ? 900 : 1400);
    this._tone(big ? 140 : 200, 0.3, 'sawtooth', 0.25, 40);
  }

  // Rising chime arpeggio when a delivery lands at the beacon.
  delivery() {
    this.ensure();
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => {
      setTimeout(() => this._tone(f, 0.22, 'triangle', 0.4), i * 70);
    });
  }

  // Little fanfare when a new wave begins.
  fanfare() {
    this.ensure();
    const notes = [392, 523, 659, 784];
    notes.forEach((f, i) => {
      setTimeout(() => this._tone(f, 0.18, 'triangle', 0.35), i * 80);
    });
  }

  // Low thud when the ship is hit.
  hit() {
    this.ensure();
    this._noise(0.25, 0.6, 500);
    this._tone(110, 0.3, 'sawtooth', 0.4, 45);
  }

  // Whoosh for the dash burst.
  dash() {
    this.ensure();
    this._noise(0.18, 0.3, 2400);
  }
}
