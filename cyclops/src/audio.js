/* ==========================================================================
   CYCLOPS: THE LAST COMMAND — Procedural Web Audio Synthesizer
   Synthesizes iconic Ruby-Quartz Optic Blast hum, Unleashed concussive roar,
   X-Jet afterburners, Sentinel metallic stomps & palm repulsors, Doom emerald
   drone, tragic elegy strings, and planetary fracture detonation.
   ========================================================================== */

window.CyclopsGame = window.CyclopsGame || {};

(function (ns) {
  class CyclopsAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.muted = false;
      this._unlockedAt = 0;

      // Continuous Optic Beam nodes
      this.beamOsc1 = null;
      this.beamOsc2 = null;
      this.beamSub = null;
      this.beamFilter = null;
      this.beamGain = null;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") {
          return this.ctx.resume().then(() => {
            if (this.ctx.state === "running") {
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

        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -10;
        comp.knee.value = 18;
        comp.ratio.value = 6;
        comp.attack.value = 0.004;
        comp.release.value = 0.22;

        this.master.connect(comp);
        comp.connect(this.ctx.destination);
        this._setupBeamSynth();
        if (this.ctx.state === "running") this._unlockedAt = performance.now();
        if (this.ctx.state === "suspended") {
          return this.ctx.resume().then(() => {
            if (this.ctx.state === "running") {
              this._unlockedAt = performance.now();
              return true;
            }
            return false;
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
      const wasBlocked = !this.muted && (!this.isRunning() || performance.now() - this._unlockedAt < 350);
      this.init();
      if (wasBlocked) {
        this.setMuted(false);
        return false;
      }
      this.setMuted(!this.muted);
      return this.muted;
    }

    _setupBeamSynth() {
      const now = this.ctx.currentTime;
      this.beamOsc1 = this.ctx.createOscillator();
      this.beamOsc2 = this.ctx.createOscillator();
      this.beamSub = this.ctx.createOscillator();
      this.beamFilter = this.ctx.createBiquadFilter();
      this.beamGain = this.ctx.createGain();

      // Iconic X-Men optic blast timbre: aggressive harmonically rich saw + detuned pulse + concussive sub
      this.beamOsc1.type = "sawtooth";
      this.beamOsc2.type = "square";
      this.beamSub.type = "sine";

      this.beamOsc1.frequency.setValueAtTime(145, now);
      this.beamOsc2.frequency.setValueAtTime(292, now);
      this.beamSub.frequency.setValueAtTime(52, now);

      this.beamFilter.type = "bandpass";
      this.beamFilter.frequency.setValueAtTime(680, now);
      this.beamFilter.Q.setValueAtTime(1.8, now);

      this.beamGain.gain.setValueAtTime(0.0001, now);

      this.beamOsc1.connect(this.beamFilter);
      this.beamOsc2.connect(this.beamFilter);
      this.beamSub.connect(this.beamGain);
      this.beamFilter.connect(this.beamGain);
      this.beamGain.connect(this.master);

      this.beamOsc1.start(now);
      this.beamOsc2.start(now);
      this.beamSub.start(now);
    }

    // level: 0 (off), 0.45 (Visor Blast), 1.0 (UNLEASHED sky-splitting roar!)
    updateOpticBeam(level, active) {
      if (!this.ctx || !this.beamGain || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const c = Math.max(0, Math.min(1, level));
      const gain = active && c > 0.02 ? 0.04 + c * 0.22 : 0.0001;
      const baseF = 135 + c * 85;

      this.beamGain.gain.setTargetAtTime(gain, now, 0.05);
      this.beamOsc1.frequency.setTargetAtTime(baseF, now, 0.05);
      this.beamOsc2.frequency.setTargetAtTime(baseF * 2.02, now, 0.05);
      this.beamSub.frequency.setTargetAtTime(42 + c * 28, now, 0.06);
      this.beamFilter.frequency.setTargetAtTime(520 + c * 1550, now, 0.06);
    }

    _noiseBuffer(duration) {
      const length = Math.floor(this.ctx.sampleRate * duration);
      const buf = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
      return buf;
    }

    playXJetTakeoff() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this._noiseBuffer(1.4);
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 2.0;
      bp.frequency.setValueAtTime(320, now);
      bp.frequency.exponentialRampToValueAtTime(1650, now + 0.9);
      bp.frequency.exponentialRampToValueAtTime(420, now + 1.38);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.24, now + 0.35);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.38);

      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(now);
    }

    playSentinelRepulsorCharge() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.42);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.16, now + 0.34);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.46);

      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.48);
    }

    playAmbushImpact() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;

      const sub = this.ctx.createOscillator();
      sub.type = "sine";
      sub.frequency.setValueAtTime(130, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 0.55);
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.55, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
      sub.connect(sg);
      sg.connect(this.master);
      sub.start(now);
      sub.stop(now + 0.65);

      const noise = this.ctx.createBufferSource();
      noise.buffer = this._noiseBuffer(0.75);
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(2600, now);
      lp.frequency.exponentialRampToValueAtTime(240, now + 0.72);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.45, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.74);
      noise.connect(lp);
      lp.connect(ng);
      ng.connect(this.master);
      noise.start(now);
    }

    playUnleashedBurst() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;

      // Massive concussive bass shockwave as visor comes off & eyes open!
      const sub = this.ctx.createOscillator();
      sub.type = "sine";
      sub.frequency.setValueAtTime(150, now);
      sub.frequency.exponentialRampToValueAtTime(30, now + 1.1);
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.68, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
      sub.connect(sg);
      sg.connect(this.master);
      sub.start(now);
      sub.stop(now + 1.3);

      // Broad laser energy shear roar
      const noise = this.ctx.createBufferSource();
      noise.buffer = this._noiseBuffer(2.1);
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1400, now);
      bp.frequency.exponentialRampToValueAtTime(620, now + 2.0);
      bp.Q.value = 1.1;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.01, now);
      ng.gain.linearRampToValueAtTime(0.46, now + 0.08);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 2.05);
      noise.connect(bp);
      bp.connect(ng);
      ng.connect(this.master);
      noise.start(now);
    }

    playFinalRestElegy() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;
      // Noble, heartbreaking F minor / Db orchestral farewell chord for Captain Cyclops
      [174.61, 207.65, 261.63, 349.23, 415.3].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = idx % 2 === 0 ? "triangle" : "sawtooth";
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((idx - 2) * 5, now);

        const lp = this.ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(420, now);
        lp.frequency.linearRampToValueAtTime(1250, now + 1.2);
        lp.frequency.exponentialRampToValueAtTime(280, now + 3.6);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.055, now + 0.75);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 3.7);

        osc.connect(lp);
        lp.connect(g);
        g.connect(this.master);
        osc.start(now);
        osc.stop(now + 3.8);
      });
    }

    playPlanetFractureBoom() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;
      const sub = this.ctx.createOscillator();
      sub.type = "sine";
      sub.frequency.setValueAtTime(105, now);
      sub.frequency.exponentialRampToValueAtTime(20, now + 2.2);
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.76, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
      sub.connect(sg);
      sg.connect(this.master);
      sub.start(now);
      sub.stop(now + 2.6);

      const noise = this.ctx.createBufferSource();
      noise.buffer = this._noiseBuffer(2.8);
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(2900, now);
      lp.frequency.exponentialRampToValueAtTime(120, now + 2.6);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.01, now);
      ng.gain.linearRampToValueAtTime(0.62, now + 0.04);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 2.75);
      noise.connect(lp);
      lp.connect(ng);
      ng.connect(this.master);
      noise.start(now);
    }

    playHeroicRescue() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;
      [261.63, 329.63, 392.0, 523.25, 659.25].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now + i * 0.1);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, now + i * 0.1);
        g.gain.linearRampToValueAtTime(0.09, now + i * 0.1 + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.1 + 1.4);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 1.5);
      });
    }
  }

  ns.CyclopsAudio = CyclopsAudio;
})(window.CyclopsGame);
