// Web Audio API Synthesizer for notifications and ambient focus (100% offline)

class SoundFX {
  private ctx: AudioContext | null = null;
  private noiseNode: AudioNode | null = null;
  private isNoisePlaying: boolean = false;

  private getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // Play a pleasant chime when Pomodoro finishes
  playChime(type: 'work_done' | 'break_done' | 'ding') {
    try {
      const ctx = this.getContext();
      const now = ctx.currentTime;

      if (type === 'work_done') {
        // Ascending harmonic chord (E5, G#5, B5, E6)
        const freqs = [659.25, 830.61, 987.77, 1318.51];
        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.12);

          gain.gain.setValueAtTime(0, now + idx * 0.12);
          gain.gain.linearRampToValueAtTime(0.2, now + idx * 0.12 + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 1.2);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(now + idx * 0.12);
          osc.stop(now + idx * 0.12 + 1.2);
        });
      } else if (type === 'break_done') {
        // Return to focus bell (Gentle double bell)
        [523.25, 659.25].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.2);

          gain.gain.setValueAtTime(0, now + idx * 0.2);
          gain.gain.linearRampToValueAtTime(0.25, now + idx * 0.2 + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.2 + 0.9);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(now + idx * 0.2);
          osc.stop(now + idx * 0.2 + 0.9);
        });
      } else {
        // Short subtle click/ding
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
      }
    } catch {
      // Audio might fail if user hasn't interacted with page yet
    }
  }

  // Generate gentle ambient noise (Lab Hum / Brown Noise for deep engineering study)
  toggleAmbientNoise(enable: boolean, type: 'brown' | 'white' = 'brown') {
    try {
      const ctx = this.getContext();
      if (!enable) {
        if (this.noiseNode) {
          (this.noiseNode as AudioBufferSourceNode).stop();
          this.noiseNode.disconnect();
          this.noiseNode = null;
        }
        this.isNoisePlaying = false;
        return;
      }

      if (this.isNoisePlaying) return;

      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);

      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        if (type === 'brown') {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 2.5; // Gain boost for brown noise
        } else {
          output[i] = (Math.random() * 2 - 1) * 0.05;
        }
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 450; // Warm cozy frequency cut

      const gain = ctx.createGain();
      gain.gain.value = 0.12;

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      whiteNoise.start();
      this.noiseNode = whiteNoise;
      this.isNoisePlaying = true;
    } catch {
      // Ignore audio error
    }
  }

  isAmbientPlaying(): boolean {
    return this.isNoisePlaying;
  }
}

export const soundFX = new SoundFX();
