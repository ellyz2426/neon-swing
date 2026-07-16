// Procedural audio for Neon Swing VR
export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicPlaying = false;
  private musicOscs: OscillatorNode[] = [];

  sfxVolume = 0.7;
  musicVolume = 0.3;

  private ensureCtx() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVolume;
      this.sfxGain.connect(this.masterGain);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVolume;
      this.musicGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  setSfxVolume(v: number) {
    this.sfxVolume = v;
    if (this.sfxGain) this.sfxGain.gain.value = v;
  }

  setMusicVolume(v: number) {
    this.musicVolume = v;
    if (this.musicGain) this.musicGain.gain.value = v;
  }

  playWhoosh(speed: number) {
    const ctx = this.ensureCtx();
    const duration = 0.3;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    const buf = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.3;
    }
    noise.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(300 + speed * 800, now);
    bp.Q.value = 2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.15 * Math.min(speed, 1), now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(bp).connect(gain).connect(this.sfxGain!);
    noise.start(now);
    noise.stop(now + duration);
  }

  playHit() {
    const ctx = this.ensureCtx();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1760, now + 0.05);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain).connect(this.sfxGain!);
    osc.start(now);
    osc.stop(now + 0.3);

    // Chime layer
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1318, now);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.2, now);
    g2.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc2.connect(g2).connect(this.sfxGain!);
    osc2.start(now);
    osc2.stop(now + 0.4);
  }

  playGrab() {
    const ctx = this.ensureCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.linearRampToValueAtTime(660, now + 0.08);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(g).connect(this.sfxGain!);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playRelease() {
    const ctx = this.ensureCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.linearRampToValueAtTime(330, now + 0.15);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.25, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g).connect(this.sfxGain!);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playLevelComplete() {
    const ctx = this.ensureCtx();
    const now = ctx.currentTime;
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      const t = now + i * 0.12;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.3, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      osc.connect(g).connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  }

  playClick() {
    const ctx = this.ensureCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = 800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(g).connect(this.sfxGain!);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  startMusic() {
    if (this.musicPlaying) return;
    const ctx = this.ensureCtx();
    this.musicPlaying = true;

    // Ambient drone pad
    const chords = [
      [130.81, 164.81, 196.00], // C3 E3 G3
      [110.00, 138.59, 164.81], // A2 C#3 E3
      [146.83, 185.00, 220.00], // D3 F#3 A3
      [123.47, 155.56, 185.00], // B2 D#3 F#3
    ];

    const now = ctx.currentTime;
    for (const freqs of chords[0]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freqs;
      const g = ctx.createGain();
      g.gain.value = 0.04;
      osc.connect(g).connect(this.musicGain!);
      osc.start(now);
      this.musicOscs.push(osc);
    }

    // High shimmer
    const shimmer = ctx.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.value = 523.25;
    const sg = ctx.createGain();
    sg.gain.value = 0.015;
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.3;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.01;
    lfo.connect(lfoGain).connect(sg.gain);
    shimmer.connect(sg).connect(this.musicGain!);
    shimmer.start(now);
    lfo.start(now);
    this.musicOscs.push(shimmer, lfo);
  }

  stopMusic() {
    for (const osc of this.musicOscs) {
      try { osc.stop(); } catch (_e) { /* ok */ }
    }
    this.musicOscs = [];
    this.musicPlaying = false;
  }
}
