/* ==========================================================================
   SENTRY: THE VOID FALL — Procedural Web Audio Engine
   Race-free auto-unlock + Ionosphere lightning, Ten Rings resonant gong,
   Namor ocean surge, Sentry golden solar choir, Xavier telepathy snap,
   The Void abyssal corruption drone, and Twin-Earth collision supernova.
   ========================================================================== */

window.SentryGame = window.SentryGame || {};

(function (ns) {
  class SentryAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.muted = false;
      this._unlockedAt = 0;

      // Continuous cosmic drone (shifts bright solar <-> dark abyssal Void!)
      this.droneOsc1 = null;
      this.droneOsc2 = null;
      this.droneFilter = null;
      this.droneGain = null;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") {
          return this.ctx.resume().then(() => {
            if (this.ctx.state === "running") { this._unlockedAt = performance.now(); return true; }
            return false;
          }).catch(() => false);
        }
        return Promise.resolve(this.ctx.state === "running");
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return Promise.resolve(false);
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.72;

        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -10; comp.knee.value = 18; comp.ratio.value = 6;
        this.master.connect(comp); comp.connect(this.ctx.destination);

        const now = this.ctx.currentTime;
        this.droneOsc1 = this.ctx.createOscillator();
        this.droneOsc2 = this.ctx.createOscillator();
        this.droneFilter = this.ctx.createBiquadFilter();
        this.droneGain = this.ctx.createGain();
        this.droneOsc1.type = "sawtooth";
        this.droneOsc2.type = "triangle";
        this.droneFilter.type = "lowpass";
        this.droneGain.gain.setValueAtTime(0.0001, now);
        this.droneOsc1.connect(this.droneFilter);
        this.droneOsc2.connect(this.droneFilter);
        this.droneFilter.connect(this.droneGain);
        this.droneGain.connect(this.master);
        this.droneOsc1.start(now);
        this.droneOsc2.start(now);

        if (this.ctx.state === "running") this._unlockedAt = performance.now();
        if (this.ctx.state === "suspended") {
          return this.ctx.resume().then(() => {
            if (this.ctx.state === "running") { this._unlockedAt = performance.now(); return true; }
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

    setMuted(m) {
      this.muted = m;
      if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.72, this.ctx.currentTime, 0.04);
    }

    toggleMute() {
      const wasBlocked = !this.muted && (!this.isRunning() || performance.now() - this._unlockedAt < 350);
      this.init();
      if (wasBlocked) { this.setMuted(false); return false; }
      this.setMuted(!this.muted);
      return this.muted;
    }

    // mode: "ion" | "solar" | "void"
    updateAmbient(intensity, mode, active) {
      if (!this.ctx || !this.droneGain || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const c = Math.max(0, Math.min(1, intensity));
      const baseF = mode === "void" ? 38 : mode === "solar" ? 110 : 62;
      const ratio = mode === "void" ? 1.414 : mode === "solar" ? 1.5 : 2.01; // tritone for Void, pure fifth for Solar!
      this.droneGain.gain.setTargetAtTime(active ? 0.015 + c * 0.08 : 0.0001, now, 0.08);
      this.droneOsc1.frequency.setTargetAtTime(baseF, now, 0.1);
      this.droneOsc2.frequency.setTargetAtTime(baseF * ratio, now, 0.1);
      this.droneFilter.frequency.setTargetAtTime(mode === "void" ? 170 : 260 + c * 900, now, 0.1);
    }

    _noise(dur) {
      const len = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      return buf;
    }

    // Shang-Chi Giant Ten Rings metallic gong + Magneto ionosphere crackle
    playTenRingsSlam() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;
      [196, 293.66, 440, 587.33].forEach((f, i) => {
        const o = this.ctx.createOscillator();
        o.type = i === 0 ? "sine" : "triangle";
        o.frequency.setValueAtTime(f, now);
        o.frequency.exponentialRampToValueAtTime(f * 0.96, now + 1.1);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.14 / (i * 0.4 + 1), now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 1.2);
        o.connect(g); g.connect(this.master); o.start(now); o.stop(now + 1.25);
      });
      const n = this.ctx.createBufferSource(); n.buffer = this._noise(0.5);
      const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1200; bp.Q.value = 2;
      const ng = this.ctx.createGain(); ng.gain.setValueAtTime(0.28, now); ng.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      n.connect(bp); bp.connect(ng); ng.connect(this.master); n.start(now);
    }

    // Sentry golden solar arrival chord
    playSentryArrival() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;
      [130.81, 261.63, 329.63, 392.0, 523.25, 659.25].forEach((f, i) => {
        const o = this.ctx.createOscillator();
        o.type = i % 2 === 0 ? "triangle" : "sawtooth";
        o.frequency.setValueAtTime(f, now);
        const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass";
        lp.frequency.setValueAtTime(420, now); lp.frequency.exponentialRampToValueAtTime(2400, now + 1.1);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.065, now + 0.55);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 2.6);
        o.connect(lp); lp.connect(g); g.connect(this.master); o.start(now); o.stop(now + 2.7);
      });
    }

    // Telepathic Shield / Intercept Doom Assassin
    playTelepathicBlast() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;
      const o = this.ctx.createOscillator(); o.type = "sine";
      o.frequency.setValueAtTime(1180, now); o.frequency.exponentialRampToValueAtTime(340, now + 0.24);
      const g = this.ctx.createGain(); g.gain.setValueAtTime(0.24, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      o.connect(g); g.connect(this.master); o.start(now); o.stop(now + 0.26);
    }

    // Fatal Ambush on Professor X -> Telepathic Link Shatters + The Void Awakens!
    playVoidTakeover() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;
      // Sharp glass-like telepathic shatter
      const snap = this.ctx.createOscillator(); snap.type = "sawtooth";
      snap.frequency.setValueAtTime(1800, now); snap.frequency.exponentialRampToValueAtTime(55, now + 0.45);
      const sg = this.ctx.createGain(); sg.gain.setValueAtTime(0.32, now); sg.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      snap.connect(sg); sg.connect(this.master); snap.start(now); snap.stop(now + 0.55);

      // Ominous abyssal Void descent tritone
      [73.42, 103.83, 146.83].forEach((f) => {
        const o = this.ctx.createOscillator(); o.type = "sawtooth";
        o.frequency.setValueAtTime(f, now + 0.1); o.frequency.exponentialRampToValueAtTime(f * 0.72, now + 2.6);
        const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 340;
        const g = this.ctx.createGain(); g.gain.setValueAtTime(0.001, now + 0.1);
        g.gain.linearRampToValueAtTime(0.11, now + 0.5); g.gain.exponentialRampToValueAtTime(0.0008, now + 2.8);
        o.connect(lp); lp.connect(g); g.connect(this.master); o.start(now + 0.1); o.stop(now + 2.9);
      });
    }

    // What-If Sentry Solar Eruption pushing the Alternate Earth away!
    playSolarEruption() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;
      const sub = this.ctx.createOscillator(); sub.type = "sine";
      sub.frequency.setValueAtTime(90, now); sub.frequency.exponentialRampToValueAtTime(180, now + 0.35); sub.frequency.exponentialRampToValueAtTime(48, now + 1.8);
      const sg = this.ctx.createGain(); sg.gain.setValueAtTime(0.42, now); sg.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
      sub.connect(sg); sg.connect(this.master); sub.start(now); sub.stop(now + 2.0);
      this.playSentryArrival();
    }

    // Cataclysmic Twin-Earth Collision Supernova
    playTwinEarthExplosion() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const now = this.ctx.currentTime;
      const sub = this.ctx.createOscillator(); sub.type = "sine";
      sub.frequency.setValueAtTime(110, now); sub.frequency.exponentialRampToValueAtTime(18, now + 2.4);
      const sg = this.ctx.createGain(); sg.gain.setValueAtTime(0.78, now); sg.gain.exponentialRampToValueAtTime(0.001, now + 2.7);
      sub.connect(sg); sg.connect(this.master); sub.start(now); sub.stop(now + 2.8);

      const n = this.ctx.createBufferSource(); n.buffer = this._noise(3.0);
      const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(3200, now); lp.frequency.exponentialRampToValueAtTime(110, now + 2.8);
      const ng = this.ctx.createGain(); ng.gain.setValueAtTime(0.01, now); ng.gain.linearRampToValueAtTime(0.68, now + 0.04); ng.gain.exponentialRampToValueAtTime(0.001, now + 2.95);
      n.connect(lp); lp.connect(ng); ng.connect(this.master); n.start(now);
    }
  }

  ns.SentryAudio = SentryAudio;
})(window.SentryGame);
