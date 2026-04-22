type SoundType = 'hit' | 'miss' | 'destroy' | 'place' | 'turn';

class AudioManager {
  private context: AudioContext | null = null;
  private buffers: Map<SoundType, AudioBuffer> = new Map();
  private gainNode: GainNode | null = null;
  private isMuted = false;

  async init() {
    if (this.context) return;
    this.context = new AudioContext();
    this.gainNode = this.context.createGain();
    this.gainNode.connect(this.context.destination);
    await this.generateSounds();
  }

  private async generateSounds() {
    if (!this.context) return;
    const ctx = this.context;

    // Hit: short noise burst
    const hitBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    const hitData = hitBuffer.getChannelData(0);
    for (let i = 0; i < hitData.length; i++) {
      const t = i / ctx.sampleRate;
      hitData[i] = (Math.random() * 2 - 1) * Math.exp(-t * 15) * 0.5;
    }
    this.buffers.set('hit', hitBuffer);

    // Miss: water splash
    const missBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.15, ctx.sampleRate);
    const missData = missBuffer.getChannelData(0);
    for (let i = 0; i < missData.length; i++) {
      const t = i / ctx.sampleRate;
      missData[i] = (Math.random() * 2 - 1) * Math.exp(-t * 20) * 0.3;
    }
    this.buffers.set('miss', missBuffer);

    // Destroy: explosion
    const destroyBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const destroyData = destroyBuffer.getChannelData(0);
    for (let i = 0; i < destroyData.length; i++) {
      const t = i / ctx.sampleRate;
      const noise = Math.random() * 2 - 1;
      const tone = Math.sin(2 * Math.PI * 80 * t) * Math.exp(-t * 5);
      destroyData[i] = (noise * 0.3 + tone * 0.7) * Math.exp(-t * 6);
    }
    this.buffers.set('destroy', destroyBuffer);

    // Place: click
    const placeBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate);
    const placeData = placeBuffer.getChannelData(0);
    for (let i = 0; i < placeData.length; i++) {
      placeData[i] = (Math.random() * 2 - 1) * Math.exp(-i / 1000);
    }
    this.buffers.set('place', placeBuffer);

    // Turn: short tone
    const turnBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
    const turnData = turnBuffer.getChannelData(0);
    for (let i = 0; i < turnData.length; i++) {
      const t = i / ctx.sampleRate;
      turnData[i] = Math.sin(2 * Math.PI * 440 * t) * Math.exp(-t * 10) * 0.2;
    }
    this.buffers.set('turn', turnBuffer);
  }

  play(sound: SoundType, volume = 1.0) {
    if (!this.context || this.isMuted) return;
    if (this.context.state === 'suspended') {
      this.context.resume();
    }
    const buffer = this.buffers.get(sound);
    if (!buffer) return;
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const gain = this.context.createGain();
    gain.gain.value = volume;
    source.connect(gain).connect(this.gainNode!);
    source.start();
  }

  setMuted(muted: boolean) {
    this.isMuted = muted;
  }
}

export const audioManager = new AudioManager();