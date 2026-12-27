/* ==========================================================================
   Procedural Web Audio Cinematic Sound Engine
   Zero external assets — synthesizes organic web thwips, electromagnetic hum,
   bullet-time sub drop, bomb arming beep, tragic strings swell, and blast.
   ========================================================================== */

window.TobeyGame = window.TobeyGame || {};

(function (ns) {
  class CinematicAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.muted = false;
      this.unlocked = false;
      this._unlockedAt = 0;

      // Continuous magnetic drone nodes
      this.magOsc1 = null;
      this.magOsc2 = null;
      this.magGain = null;
      this.magFilter = null;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") {
          return this.ctx.resume().then(() => {
            if (this.ctx.state === "running") {
              this.unlocked = true;
              this._unlockedAt = performance.now();
              return true;
            }
            return false;
          }).catch(() => false);
        }
        return Promise.resolve(this.ctx.state === "running");
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return Promise.resolve(false);

      try {
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.72;

        // Subtle master compressor to prevent explosion clipping
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -10;
        comp.knee.value = 18;
        comp.ratio.value = 6;
        comp.attack.value = 0.004;
        comp.release.value = 0.22;

        this.master.connect(comp);
        comp.connect(this.ctx.destination);

        this._setupMagneticHum();
        this.unlocked = this.ctx.state === "running";
        if (this.unlocked) this._unlockedAt = performance.now();
        if (this.ctx.state === "suspended") {
          return this.ctx.resume().then(() => {
            this.unlocked = this.ctx.state === "running";
            if (this.unlocked) this._unlockedAt = performance.now();
            return this.unlocked;
          }).catch(() => false);
        }
        return Promise.resolve(true);
      } catch (e) {
        return Promise.resolve(false);
      }
    }

    isRunning() {
      return !!(this.ctx && this.ctx.state === "running");
    }

    setMuted(muted) {
      this.muted = muted;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.04);
      }
    }

    toggleMute() {
      // If autoplay blocked audio or just unlocked within the same click gesture, keep sound ON!
      const wasBlocked = !this.muted && (!this.isRunning() || performance.now() - this._unlockedAt < 350);
      this.init();
      if (wasBlocked) {
        this.setMuted(false);
        return false;
      }
      this.setMuted(!this.muted);
      return this.muted;
    }

    _setupMagneticHum() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      this.magOsc1 = this.ctx.createOscillator();
      this.magOsc2 = this.ctx.createOscillator();
      this.magFilter = this.ctx.createBiquadFilter();
      this.magGain = this.ctx.createGain();

      this.magOsc1.type = "sawtooth";
      this.magOsc2.type = "triangle";
      this.magOsc1.frequency.setValueAtTime(52, now);
      this.magOsc2.frequency.setValueAtTime(104.8, now);

      this.magFilter.type = "lowpass";
      this.magFilter.frequency.setValueAtTime(220, now);
      this.magFilter.Q.setValueAtTime(5, now);

      this.magGain.gain.setValueAtTime(0.0001, now);

      this.magOsc1.connect(this.magFilter);
      this.magOsc2.connect(this.magFilter);
      this.magFilter.connect(this.magGain);
      this.magGain.connect(this.master);

      this.magOsc1.start(now);
      this.magOsc2.start(now);
    }

    updateMagneticHum(intensity, active) {
      if (!this.ctx || !this.magGain || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const clamped = Math.max(0, Math.min(1, intensity));
      const targetGain = active ? 0.018 + clamped * 0.075 : 0.0001;
      const baseFreq = 46 + clamped * 44;

      this.magGain.gain.setTargetAtTime(targetGain, now, 0.08);
      this.magOsc1.frequency.setTargetAtTime(baseFreq, now, 0.08);
      this.magOsc2.frequency.setTargetAtTime(baseFreq * 2.015, now, 0.08);
      this.magFilter.frequency.setTargetAtTime(160 + clamped * 520, now, 0.08);
    }

    _noiseBuffer(duration) {
      const length = Math.floor(this.ctx.sampleRate * duration);
      const buf = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buf;
    }

    // Organic Tobey web "THWIP!" — crisp high-pressure silk snap
    playWebThwip(pitchScale = 1) {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;

      // 1. Filtered noise burst
      const src = this.ctx.createBufferSource();
      src.buffer = this._noiseBuffer(0.24);
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(2400 * pitchScale, now);
      bp.frequency.exponentialRampToValueAtTime(520 * pitchScale, now + 0.18);
      bp.Q.value = 3.2;

      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.42, now + 0.012);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

      src.connect(bp);
      bp.connect(ng);
      ng.connect(this.master);
      src.start(now);

      // 2. Whip chirp tone
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1350 * pitchScale, now);
      osc.frequency.exponentialRampToValueAtTime(290 * pitchScale, now + 0.14);

      const og = this.ctx.createGain();
      og.gain.setValueAtTime(0.22, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc.connect(og);
      og.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.16);
    }

    // Dual-web slingshot whoosh launch
    playSlingshotLaunch() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;

      const src = this.ctx.createBufferSource();
      src.buffer = this._noiseBuffer(0.55);
      const lp = this.ctx.createBiquadFilter();
      lp.type = "bandpass";
      lp.frequency.setValueAtTime(280, now);
      lp.frequency.exponentialRampToValueAtTime(1250, now + 0.28);
      lp.frequency.exponentialRampToValueAtTime(340, now + 0.52);
      lp.Q.value = 1.6;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.28, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.54);

      src.connect(lp);
      lp.connect(g);
      g.connect(this.master);
      src.start(now);
    }

    // Spider-Sense / Bullet-Time sub bass drop
    playBulletTimeEnter() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.55);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.32, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);

      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.65);

      // High Spider-Sense crystalline tingle
      const tingle = this.ctx.createOscillator();
      tingle.type = "triangle";
      tingle.frequency.setValueAtTime(1920, now);
      tingle.frequency.exponentialRampToValueAtTime(1120, now + 0.35);

      const tg = this.ctx.createGain();
      tg.gain.setValueAtTime(0.08, now);
      tg.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

      tingle.connect(tg);
      tg.connect(this.master);
      tingle.start(now);
      tingle.stop(now + 0.38);
    }

    // Magneto forceful magnetic yank pulse
    playMagneticYank() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(95, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.16);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.45);

      const f = this.ctx.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.setValueAtTime(420, now);
      f.Q.value = 4;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.28, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

      osc.connect(f);
      f.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.5);
    }

    // Web snapping or missing in slow-motion + tragic string chord
    playTragicMissChord() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;

      // Haunting D minor / Bb cinematic grief chord (inspired by Video 2's emotional swell)
      const freqs = [146.83, 220.0, 261.63, 349.23, 440.0];
      freqs.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = idx % 2 === 0 ? "sawtooth" : "triangle";
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((idx - 2) * 6, now);

        const lp = this.ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(380, now);
        lp.frequency.linearRampToValueAtTime(1150, now + 1.4);
        lp.frequency.exponentialRampToValueAtTime(260, now + 3.4);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.052, now + 0.85);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 3.5);

        osc.connect(lp);
        lp.connect(g);
        g.connect(this.master);
        osc.start(now);
        osc.stop(now + 3.6);
      });
    }

    // Bomb DISARMED -> > ARMED < menacing electronic chirp
    playBombArmed() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;

      [0, 0.14, 0.28].forEach((offset, i) => {
        const osc = this.ctx.createOscillator();
        osc.type = "square";
        const f = i === 2 ? 1240 : 880;
        osc.frequency.setValueAtTime(f, now + offset);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, now + offset);
        g.gain.linearRampToValueAtTime(0.14, now + offset + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);

        const lp = this.ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 2400;

        osc.connect(lp);
        lp.connect(g);
        g.connect(this.master);
        osc.start(now + offset);
        osc.stop(now + offset + 0.12);
      });
    }

    // Heroic web catch / disarm chord (Alternate Timeline)
    playHeroicCatch(disarmed = false) {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;
      const freqs = disarmed ? [261.63, 329.63, 392.0, 523.25, 659.25] : [220, 329.63, 440];
      freqs.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(disarmed ? 0.075 : 0.09, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0008, now + (disarmed ? 2.2 : 0.6));

        osc.connect(g);
        g.connect(this.master);
        osc.start(now);
        osc.stop(now + (disarmed ? 2.3 : 0.65));
      });
    }

    // Cataclysmic Incursion Thermonuclear Explosion
    playCataclysmicExplosion() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;

      // 1. Seismic sub-bass drop
      const sub = this.ctx.createOscillator();
      sub.type = "sine";
      sub.frequency.setValueAtTime(115, now);
      sub.frequency.exponentialRampToValueAtTime(22, now + 1.8);

      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.75, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 2.4);

      sub.connect(sg);
      sg.connect(this.master);
      sub.start(now);
      sub.stop(now + 2.5);

      // 2. Massive broadband blast roar
      const noise = this.ctx.createBufferSource();
      noise.buffer = this._noiseBuffer(3.2);

      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(3400, now);
      lp.frequency.exponentialRampToValueAtTime(140, now + 2.8);

      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.01, now);
      ng.gain.linearRampToValueAtTime(0.68, now + 0.03);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 3.1);

      noise.connect(lp);
      lp.connect(ng);
      ng.connect(this.master);
      noise.start(now);

      // 3. Brief cinematic post-blast silence ring (very gentle)
      const ring = this.ctx.createOscillator();
      ring.type = "sine";
      ring.frequency.setValueAtTime(2650, now + 0.4);
      const rg = this.ctx.createGain();
      rg.gain.setValueAtTime(0.0001, now);
      rg.gain.linearRampToValueAtTime(0.025, now + 0.65);
      rg.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

      ring.connect(rg);
      rg.connect(this.master);
      ring.start(now + 0.35);
      ring.stop(now + 3.3);
    }

    // Gravitational Planet Implosion: reverse vacuum suction swell -> sudden collapse snap to void silence!
    playPlanetImplosion() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;
      const snapAt = 2.45; // aligns with singularity vanish blink!

      // 1. Reverse-crescendo filtered noise suction pulling everything inward
      const noise = this.ctx.createBufferSource();
      noise.buffer = this._noiseBuffer(snapAt + 0.15);
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 2.8;
      bp.frequency.setValueAtTime(110, now);
      bp.frequency.exponentialRampToValueAtTime(1950, now + snapAt - 0.04);

      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.exponentialRampToValueAtTime(0.42, now + snapAt - 0.03);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + snapAt + 0.05);

      noise.connect(bp);
      bp.connect(ng);
      ng.connect(this.master);
      noise.start(now);

      // 2. Collapsing gravity harmonic pitch pull
      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(55, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + snapAt - 0.05);
      osc.frequency.exponentialRampToValueAtTime(28, now + snapAt + 0.16);

      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(280, now);
      lp.frequency.exponentialRampToValueAtTime(1800, now + snapAt - 0.05);

      const og = this.ctx.createGain();
      og.gain.setValueAtTime(0.001, now);
      og.gain.exponentialRampToValueAtTime(0.24, now + snapAt - 0.04);
      og.gain.exponentialRampToValueAtTime(0.0001, now + snapAt + 0.22);

      osc.connect(lp);
      lp.connect(og);
      og.connect(this.master);
      osc.start(now);
      osc.stop(now + snapAt + 0.25);

      // 3. Final vacuum singularity "POP" bass drop right before dead cosmic silence
      const pop = this.ctx.createOscillator();
      pop.type = "sine";
      pop.frequency.setValueAtTime(190, now + snapAt);
      pop.frequency.exponentialRampToValueAtTime(26, now + snapAt + 0.34);

      const pg = this.ctx.createGain();
      pg.gain.setValueAtTime(0.0001, now + snapAt - 0.01);
      pg.gain.linearRampToValueAtTime(0.55, now + snapAt + 0.01);
      pg.gain.exponentialRampToValueAtTime(0.0001, now + snapAt + 0.42);

      pop.connect(pg);
      pg.connect(this.master);
      pop.start(now + snapAt - 0.01);
      pop.stop(now + snapAt + 0.45);
    }

    // Uplifting Raimi Golden-Hour Victory Fanfare for Tobey's Celebration!
    playVictoryCelebration() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [
        { f: 261.63, t: 0.0, d: 0.45, v: 0.12 },
        { f: 392.0, t: 0.16, d: 0.45, v: 0.13 },
        { f: 523.25, t: 0.32, d: 0.55, v: 0.14 },
        { f: 587.33, t: 0.56, d: 0.45, v: 0.12 },
        { f: 659.25, t: 0.78, d: 1.55, v: 0.15 },
        { f: 783.99, t: 1.05, d: 1.65, v: 0.12 },
      ];
      notes.forEach((n) => {
        const osc = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        osc.type = "triangle";
        osc2.type = "sawtooth";
        osc.frequency.setValueAtTime(n.f, now + n.t);
        osc2.frequency.setValueAtTime(n.f * 0.5, now + n.t);

        const lp = this.ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(2200, now + n.t);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + n.t);
        g.gain.linearRampToValueAtTime(n.v, now + n.t + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0008, now + n.t + n.d);

        osc.connect(lp);
        osc2.connect(lp);
        lp.connect(g);
        g.connect(this.master);
        osc.start(now + n.t);
        osc2.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.05);
        osc2.stop(now + n.t + n.d + 0.05);
      });
    }
  }

  ns.CinematicAudio = CinematicAudio;
})(window.TobeyGame);
