(function (root) {
  'use strict';
  class RitualAudio {
    constructor() { this.context = null; this.master = null; this.enabled = false; this.volume = .35; this.ambient = true; this.voices = new Set(); this.lastBeat = -1; }
    async unlock() {
      const Audio = root.AudioContext || root.webkitAudioContext;
      if (!Audio) return false;
      try {
        if (!this.context) {
          this.context = new Audio(); this.master = this.context.createGain(); this.master.gain.value = this.enabled ? this.volume * .22 : 0;
          const limiter = this.context.createDynamicsCompressor(); limiter.threshold.value = -18; limiter.knee.value = 18; limiter.ratio.value = 5;
          this.master.connect(limiter); limiter.connect(this.context.destination);
          this.noiseBuffer = this.context.createBuffer(1, this.context.sampleRate, this.context.sampleRate);
          const data = this.noiseBuffer.getChannelData(0), rand = root.RitualModel.random(4451);
          for (let i = 0; i < data.length; i++) data[i] = rand() * 2 - 1;
        }
        if (this.context.state === 'suspended') await this.context.resume();
        return true;
      } catch { return false; }
    }
    setEnabled(value) { this.enabled = value; this.setVolume(this.volume); if (!value) this.stop(); }
    setVolume(value) { this.volume = Math.min(1, Math.max(0, value)); if (this.master) this.master.gain.setTargetAtTime(this.enabled ? this.volume * .22 : 0, this.context.currentTime, .04); }
    tone(frequency = 220, length = .12, type = 'triangle', gain = .3, endFrequency) {
      if (!this.enabled || !this.context || this.context.state !== 'running' || this.voices.size > 16) return;
      const time = this.context.currentTime, oscillator = this.context.createOscillator(), envelope = this.context.createGain();
      oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, time);
      if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), time + length);
      envelope.gain.setValueAtTime(0, time); envelope.gain.linearRampToValueAtTime(gain, time + Math.min(.02, length / 4)); envelope.gain.exponentialRampToValueAtTime(.0001, time + length);
      oscillator.connect(envelope); envelope.connect(this.master); this.voices.add(oscillator);
      oscillator.onended = () => { this.voices.delete(oscillator); oscillator.disconnect(); envelope.disconnect(); };
      oscillator.start(time); oscillator.stop(time + length + .02);
    }
    noise(length = .4, cutoff = 800, gain = .16) {
      if (!this.enabled || !this.context || this.context.state !== 'running' || this.voices.size > 16) return;
      const time = this.context.currentTime, source = this.context.createBufferSource(), filter = this.context.createBiquadFilter(), envelope = this.context.createGain();
      source.buffer = this.noiseBuffer; source.loop = true; filter.type = 'lowpass'; filter.frequency.value = cutoff;
      envelope.gain.setValueAtTime(.0001, time); envelope.gain.exponentialRampToValueAtTime(gain, time + .04); envelope.gain.exponentialRampToValueAtTime(.0001, time + length);
      source.connect(filter); filter.connect(envelope); envelope.connect(this.master); this.voices.add(source);
      source.onended = () => { this.voices.delete(source); source.disconnect(); filter.disconnect(); envelope.disconnect(); };
      source.start(time); source.stop(time + length + .02);
    }
    cue(name) {
      const sounds = { confirm: [220,.14,'square',.12,440], draw: [330,.035,'triangle',.08], undo: [160,.08,'triangle',.15,110], step: [330,.18,'triangle',.2,494], complete: [220,1.4,'triangle',.2,110] };
      if (sounds[name]) this.tone(...sounds[name]);
    }
    pulse(stage, milliseconds, element = 1, focus = true) {
      if (!this.enabled || !this.ambient) return;
      const interval = stage === 'destruction' ? .36 : stage === 'gnosis' ? .65 : 1.6;
      const beat = Math.floor(milliseconds / (interval * 1000)); if (this.lastBeat === stage + beat) return; this.lastBeat = stage + beat;
      if (stage === 'gnosis' && focus) this.tone([110,165,196,220,294,330,392][beat % 7], .9, 'triangle', .12);
      else if (stage === 'generation') this.tone([220,294,330,392,440,494,587,660][beat % 8], .09, 'square', .08);
      else if (stage === 'destruction') {
        if ([1,2,3,4].includes(element)) this.noise(.35, [700,500,280,900,1600][element], .12);
        else this.tone([110,220,165,294,196,440,330,147][element] * (beat % 3 + 1), .3, element === 5 ? 'sawtooth' : 'triangle', .09, 90);
      }
    }
    stop() { for (const voice of this.voices) { try { voice.stop(); } catch { /* Already ended. */ } } this.voices.clear(); this.lastBeat = -1; }
    async suspend() { this.stop(); if (this.context?.state === 'running') await this.context.suspend().catch(() => {}); }
  }
  root.RitualAudio = RitualAudio;
})(window);
