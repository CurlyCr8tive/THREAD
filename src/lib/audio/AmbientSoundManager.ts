/**
 * Ambient Sound Manager
 * Generates different calming ambient audio using Web Audio API
 * Creates peaceful, meditative soundscapes with multiple presets
 */

export type AmbientPreset = 'gentle' | 'forest' | 'ocean' | 'meditation';

class AmbientSoundManager {
  private audioContext: AudioContext | null = null;
  private oscillators: OscillatorNode[] = [];
  private gainNode: GainNode | null = null;
  private isPlaying = false;
  private currentPreset: AmbientPreset = 'gentle';

  initialize() {
    if (this.audioContext) {
      console.log('[Audio] AudioContext already initialized');
      return;
    }

    try {
      this.audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
      this.gainNode = this.audioContext.createGain();
      this.gainNode.connect(this.audioContext.destination);
      this.gainNode.gain.value = 0.1;
      console.log('[Audio] AudioContext initialized successfully');
      console.log('[Audio] Gain node value:', this.gainNode.gain.value);
    } catch (error) {
      console.error('[Audio] Failed to initialize AudioContext:', error);
    }
  }

  private createGentlePreset() {
    // Soft, drifting tones for calm relaxation
    const frequencies = [
      110, // A2 (low, grounding)
      164.81, // E3 (meditative)
      220, // A3 (calming)
      246.94, // B3 (peaceful)
    ];

    return frequencies.map((freq) => ({
      frequency: freq,
      lfoSpeed: 0.5,
      gain: 0.05,
    }));
  }

  private createForestPreset() {
    // Higher, more varied tones simulating forest ambience
    const frequencies = [
      130.81, // C#3
      164.81, // E3
      196.0, // G3
      246.94, // B3
      293.66, // D4
    ];

    return frequencies.map((freq) => ({
      frequency: freq,
      lfoSpeed: 0.3,
      gain: 0.04,
    }));
  }

  private createOceanPreset() {
    // Wave-like, flowing tones
    const frequencies = [
      82.41, // E2 (very low)
      123.47, // B2
      164.81, // E3
      220, // A3
    ];

    return frequencies.map((freq) => ({
      frequency: freq,
      lfoSpeed: 0.6,
      gain: 0.045,
    }));
  }

  private createMeditationPreset() {
    // Sacred, centered tones
    const frequencies = [
      136.1, // OM frequency (healing)
      174.61, // 174 Hz (pain relief)
      258.63, // E4
      341.3, // F#4
    ];

    return frequencies.map((freq) => ({
      frequency: freq,
      lfoSpeed: 0.4,
      gain: 0.055,
    }));
  }

  private getPresetConfig(preset: AmbientPreset) {
    switch (preset) {
      case 'forest':
        return this.createForestPreset();
      case 'ocean':
        return this.createOceanPreset();
      case 'meditation':
        return this.createMeditationPreset();
      case 'gentle':
      default:
        return this.createGentlePreset();
    }
  }

  play(preset: AmbientPreset = this.currentPreset) {
    console.log('[Audio] play() called with preset:', preset);
    console.log('[Audio] audioContext exists:', !!this.audioContext);
    console.log('[Audio] isPlaying:', this.isPlaying);
    
    if (!this.audioContext || (this.isPlaying && preset === this.currentPreset)) {
      console.log('[Audio] Early return - audioContext or already playing');
      return;
    }

    this.stop();
    this.currentPreset = preset;
    this.initialize();

    const config = this.getPresetConfig(preset);
    console.log('[Audio] Starting preset with', config.length, 'oscillators');

    config.forEach(({ frequency, lfoSpeed, gain }) => {
      const osc = this.audioContext!.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, this.audioContext!.currentTime);

      // Add subtle frequency modulation for movement
      const lfo = this.audioContext!.createOscillator();
      lfo.frequency.setValueAtTime(lfoSpeed, this.audioContext!.currentTime);

      const lfoGain = this.audioContext!.createGain();
      lfoGain.gain.setValueAtTime(10, this.audioContext!.currentTime);

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      const oscGain = this.audioContext!.createGain();
      oscGain.gain.setValueAtTime(gain, this.audioContext!.currentTime);

      osc.connect(oscGain);
      oscGain.connect(this.gainNode!);

      osc.start();
      lfo.start();

      this.oscillators.push(osc);
      this.oscillators.push(lfo);
    });

    this.isPlaying = true;
    console.log('[Audio] Play started. isPlaying:', this.isPlaying);
  }

  stop() {
    this.oscillators.forEach((osc) => {
      try {
        osc.stop();
      } catch {
        // Already stopped
      }
    });
    this.oscillators = [];
    this.isPlaying = false;
  }

  setVolume(value: number) {
    if (this.gainNode) {
      this.gainNode.gain.setValueAtTime(
        Math.max(0, Math.min(1, value)),
        this.audioContext!.currentTime
      );
    }
  }

  isCurrentlyPlaying() {
    return this.isPlaying;
  }

  getCurrentPreset() {
    return this.currentPreset;
  }
}

export default AmbientSoundManager;

