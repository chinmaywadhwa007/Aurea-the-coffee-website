export type SoundscapePresetId = 'rain' | 'steam' | 'pour' | 'cafe' | 'custom';

export interface CafeAudioLayers {
  rain: number; // 0..1
  steam: number; // 0..1
  pour: number; // 0..1
}

export interface CafeAudioState {
  playing: boolean;
  preset: SoundscapePresetId;
  master: number; // 0..1
  layers: CafeAudioLayers;
  supported: boolean;
}

export const SOUNDSCAPE_PRESETS: Record<
  Exclude<SoundscapePresetId, 'custom'>,
  { label: string; subtitle: string; layers: CafeAudioLayers }
> = {
  rain: {
    label: 'Morning Rain',
    subtitle: 'Soft rainfall on warm glass',
    layers: { rain: 0.85, steam: 0, pour: 0 },
  },
  steam: {
    label: 'Espresso Steam',
    subtitle: 'Velvet microfoam wand swirl',
    layers: { rain: 0, steam: 0.82, pour: 0 },
  },
  pour: {
    label: 'Kettle Pour',
    subtitle: 'Gooseneck V60 bloom trickle',
    layers: { rain: 0, steam: 0, pour: 0.86 },
  },
  cafe: {
    label: 'Quiet Café',
    subtitle: 'Rain, pour & distant steam',
    layers: { rain: 0.52, steam: 0.24, pour: 0.42 },
  },
};

type Listener = (state: CafeAudioState) => void;

const listeners = new Set<Listener>();

let state: CafeAudioState = {
  playing: false,
  preset: 'rain',
  master: 0.65,
  layers: { ...SOUNDSCAPE_PRESETS.rain.layers },
  supported:
    typeof window !== 'undefined' &&
    Boolean(
      window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    ),
};

// Web Audio graph references (lazy-initialized on first user play gesture)
let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let rainGain: GainNode | null = null;
let steamGain: GainNode | null = null;
let pourGain: GainNode | null = null;
let dropletTimer: number | null = null;
let suspendTimer: number | null = null;

function emit() {
  const snapshot: CafeAudioState = {
    ...state,
    layers: { ...state.layers },
  };
  listeners.forEach((fn) => fn(snapshot));
}

function createStereoPinkBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const out = buffer.getChannelData(ch);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
      b6 = white * 0.115926;
    }
    // Crossfade loop ends for seamless click-free looping
    const fadeSamples = Math.min(2048, Math.floor(length * 0.05));
    for (let i = 0; i < fadeSamples; i += 1) {
      const t = i / fadeSamples;
      out[length - fadeSamples + i] =
        out[length - fadeSamples + i] * (1 - t) + out[i] * t;
    }
  }
  return buffer;
}

function createStereoBrownBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const out = buffer.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      out[i] = last * 2.1;
    }
    const fadeSamples = Math.min(2048, Math.floor(length * 0.05));
    for (let i = 0; i < fadeSamples; i += 1) {
      const t = i / fadeSamples;
      out[length - fadeSamples + i] =
        out[length - fadeSamples + i] * (1 - t) + out[i] * t;
    }
  }
  return buffer;
}

function ensureGraph(): AudioContext | null {
  if (audioCtx) return audioCtx;
  if (typeof window === 'undefined') return null;

  const AudioCtxCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtxCtor) return null;

  const ctx = new AudioCtxCtor();
  audioCtx = ctx;

  const pinkBuf = createStereoPinkBuffer(ctx, 4);
  const brownBuf = createStereoBrownBuffer(ctx, 4);

  // Master gentle warmth & safety limiter
  const warmShelf = ctx.createBiquadFilter();
  warmShelf.type = 'highshelf';
  warmShelf.frequency.value = 5400;
  warmShelf.gain.value = -4.5;

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -16;
  compressor.knee.value = 18;
  compressor.ratio.value = 3;
  compressor.attack.value = 0.02;
  compressor.release.value = 0.25;

  masterGain = ctx.createGain();
  masterGain.gain.value = 0.0001;

  warmShelf.connect(compressor);
  compressor.connect(masterGain);
  masterGain.connect(ctx.destination);

  // -------------------------------------------------------
  // 1. MORNING RAIN (warm brown body + soft pink rainfall + slow weather swell)
  // -------------------------------------------------------
  rainGain = ctx.createGain();
  rainGain.gain.value = 0;
  rainGain.connect(warmShelf);

  const rainBodySrc = ctx.createBufferSource();
  rainBodySrc.buffer = brownBuf;
  rainBodySrc.loop = true;
  const rainBodyLp = ctx.createBiquadFilter();
  rainBodyLp.type = 'lowpass';
  rainBodyLp.frequency.value = 360;
  rainBodyLp.Q.value = 0.6;
  const rainBodyGain = ctx.createGain();
  rainBodyGain.gain.value = 0.55;
  rainBodySrc.connect(rainBodyLp).connect(rainBodyGain).connect(rainGain);
  rainBodySrc.start();

  const rainSheenSrc = ctx.createBufferSource();
  rainSheenSrc.buffer = pinkBuf;
  rainSheenSrc.loop = true;
  const rainSheenBp = ctx.createBiquadFilter();
  rainSheenBp.type = 'bandpass';
  rainSheenBp.frequency.value = 1650;
  rainSheenBp.Q.value = 0.55;
  const rainSheenGain = ctx.createGain();
  rainSheenGain.gain.value = 0.42;

  // Slow weather drift LFO
  const rainLfo = ctx.createOscillator();
  rainLfo.type = 'sine';
  rainLfo.frequency.value = 0.09;
  const rainLfoDepth = ctx.createGain();
  rainLfoDepth.gain.value = 0.08;
  rainLfo.connect(rainLfoDepth).connect(rainSheenGain.gain);
  rainLfo.start();

  rainSheenSrc.connect(rainSheenBp).connect(rainSheenGain).connect(rainGain);
  rainSheenSrc.start();

  // -------------------------------------------------------
  // 2. ESPRESSO STEAM (velvet microfoam wand swirl, warm mid-highs)
  // -------------------------------------------------------
  steamGain = ctx.createGain();
  steamGain.gain.value = 0;
  steamGain.connect(warmShelf);

  const steamSrc = ctx.createBufferSource();
  steamSrc.buffer = pinkBuf;
  steamSrc.loop = true;

  const steamLp = ctx.createBiquadFilter();
  steamLp.type = 'lowpass';
  steamLp.frequency.value = 4600;

  const steamBp = ctx.createBiquadFilter();
  steamBp.type = 'bandpass';
  steamBp.frequency.value = 2150;
  steamBp.Q.value = 1.05;

  const steamWarmth = ctx.createBiquadFilter();
  steamWarmth.type = 'lowshelf';
  steamWarmth.frequency.value = 420;
  steamWarmth.gain.value = 5;

  // Gentle cyclic pitcher-swirl modulation
  const steamLfo = ctx.createOscillator();
  steamLfo.type = 'sine';
  steamLfo.frequency.value = 0.36;
  const steamLfoDepth = ctx.createGain();
  steamLfoDepth.gain.value = 340;
  steamLfo.connect(steamLfoDepth).connect(steamBp.frequency);
  steamLfo.start();

  const steamMix = ctx.createGain();
  steamMix.gain.value = 0.48;
  steamSrc.connect(steamLp).connect(steamBp).connect(steamWarmth).connect(steamMix).connect(steamGain);
  steamSrc.start();

  // Soft warm steam rumble bed underneath
  const steamBedSrc = ctx.createBufferSource();
  steamBedSrc.buffer = brownBuf;
  steamBedSrc.loop = true;
  const steamBedLp = ctx.createBiquadFilter();
  steamBedLp.type = 'lowpass';
  steamBedLp.frequency.value = 240;
  const steamBedGain = ctx.createGain();
  steamBedGain.gain.value = 0.24;
  steamBedSrc.connect(steamBedLp).connect(steamBedGain).connect(steamGain);
  steamBedSrc.start();

  // -------------------------------------------------------
  // 3. KETTLE POUR (gooseneck pour-over stream + warm ceramic resonance)
  // -------------------------------------------------------
  pourGain = ctx.createGain();
  pourGain.gain.value = 0;
  pourGain.connect(warmShelf);

  const pourStreamSrc = ctx.createBufferSource();
  pourStreamSrc.buffer = pinkBuf;
  pourStreamSrc.loop = true;
  const pourBp = ctx.createBiquadFilter();
  pourBp.type = 'bandpass';
  pourBp.frequency.value = 1040;
  pourBp.Q.value = 1.65;

  const pourResonance = ctx.createBiquadFilter();
  pourResonance.type = 'peaking';
  pourResonance.frequency.value = 410;
  pourResonance.Q.value = 2.2;
  pourResonance.gain.value = 6;

  // Subtle spiral-pour modulation
  const pourLfo = ctx.createOscillator();
  pourLfo.type = 'sine';
  pourLfo.frequency.value = 0.24;
  const pourLfoDepth = ctx.createGain();
  pourLfoDepth.gain.value = 180;
  pourLfo.connect(pourLfoDepth).connect(pourBp.frequency);
  pourLfo.start();

  const pourMix = ctx.createGain();
  pourMix.gain.value = 0.52;
  pourStreamSrc.connect(pourBp).connect(pourResonance).connect(pourMix).connect(pourGain);
  pourStreamSrc.start();

  return ctx;
}

/** Schedules delicate organic water droplets & kettle carafe bubbles while playing */
function scheduleOrganicDroplets() {
  if (dropletTimer !== null) {
    window.clearTimeout(dropletTimer);
    dropletTimer = null;
  }
  if (!state.playing || !audioCtx || audioCtx.state !== 'running') return;

  const rainLevel = state.layers.rain;
  const pourLevel = state.layers.pour;

  if (rainLevel > 0.05 || pourLevel > 0.05) {
    const now = audioCtx.currentTime;

    // Gentle carafe bubble / pour droplet
    if (pourLevel > 0.05 && pourGain && Math.random() < 0.72) {
      const osc = audioCtx.createOscillator();
      const env = audioCtx.createGain();
      const baseFreq = 560 + Math.random() * 620;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.38, now + 0.045);

      const peak = 0.022 * pourLevel;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

      osc.connect(env).connect(pourGain);
      osc.start(now);
      osc.stop(now + 0.06);
    }

    // Soft distant raindrop tap
    if (rainLevel > 0.05 && rainGain && Math.random() < 0.55) {
      const osc = audioCtx.createOscillator();
      const env = audioCtx.createGain();
      const freq = 950 + Math.random() * 1400;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.032);

      const peak = 0.011 * rainLevel;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + 0.004);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);

      osc.connect(env).connect(rainGain);
      osc.start(now);
      osc.stop(now + 0.04);
    }
  }

  const nextDelay = 190 + Math.random() * 440;
  dropletTimer = window.setTimeout(scheduleOrganicDroplets, nextDelay);
}

function applyGains(rampSec = 0.24) {
  if (!audioCtx || !masterGain || !rainGain || !steamGain || !pourGain) return;
  const now = audioCtx.currentTime;
  const tau = Math.max(0.03, rampSec / 3);

  rainGain.gain.setTargetAtTime(state.layers.rain * 0.75, now, tau);
  steamGain.gain.setTargetAtTime(state.layers.steam * 0.65, now, tau);
  pourGain.gain.setTargetAtTime(state.layers.pour * 0.78, now, tau);

  const targetMaster = state.playing ? Math.max(0.0001, state.master * 0.68) : 0.0001;
  masterGain.gain.setTargetAtTime(targetMaster, now, tau);
}

export function getCafeAudioState(): CafeAudioState {
  return { ...state, layers: { ...state.layers } };
}

export function subscribeCafeAudio(listener: Listener): () => void {
  listeners.add(listener);
  listener(getCafeAudioState());
  return () => {
    listeners.delete(listener);
  };
}

export async function startCafeAudio(preset?: Exclude<SoundscapePresetId, 'custom'>) {
  if (preset) {
    state = {
      ...state,
      preset,
      layers: { ...SOUNDSCAPE_PRESETS[preset].layers },
    };
  } else if (
    state.layers.rain <= 0.01 &&
    state.layers.steam <= 0.01 &&
    state.layers.pour <= 0.01
  ) {
    state = {
      ...state,
      preset: 'rain',
      layers: { ...SOUNDSCAPE_PRESETS.rain.layers },
    };
  }

  const ctx = ensureGraph();
  if (!ctx) return;

  if (suspendTimer !== null) {
    window.clearTimeout(suspendTimer);
    suspendTimer = null;
  }

  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      return;
    }
  }

  state = { ...state, playing: true };
  applyGains(0.35);
  scheduleOrganicDroplets();
  emit();
}

export function stopCafeAudio() {
  state = { ...state, playing: false };
  if (dropletTimer !== null) {
    window.clearTimeout(dropletTimer);
    dropletTimer = null;
  }
  applyGains(0.28);

  if (audioCtx && audioCtx.state === 'running') {
    if (suspendTimer !== null) window.clearTimeout(suspendTimer);
    suspendTimer = window.setTimeout(() => {
      suspendTimer = null;
      if (!state.playing && audioCtx && audioCtx.state === 'running') {
        void audioCtx.suspend();
      }
    }, 360);
  }
  emit();
}

export function toggleCafeAudio(fallbackPreset?: Exclude<SoundscapePresetId, 'custom'>) {
  if (state.playing) {
    stopCafeAudio();
  } else {
    void startCafeAudio(fallbackPreset);
  }
}

export function selectSoundscapePreset(preset: Exclude<SoundscapePresetId, 'custom'>) {
  state = {
    ...state,
    preset,
    layers: { ...SOUNDSCAPE_PRESETS[preset].layers },
  };
  if (!state.playing) {
    void startCafeAudio(preset);
  } else {
    applyGains(0.32);
    emit();
  }
}

export function setSoundscapeLayer(layer: keyof CafeAudioLayers, value: number) {
  const clamped = Math.max(0, Math.min(1, value));
  const nextLayers = { ...state.layers, [layer]: clamped };
  const anyActive = nextLayers.rain > 0.01 || nextLayers.steam > 0.01 || nextLayers.pour > 0.01;

  state = {
    ...state,
    preset: 'custom',
    layers: nextLayers,
  };

  if (anyActive && !state.playing) {
    void startCafeAudio();
  } else if (!anyActive && state.playing) {
    stopCafeAudio();
  } else {
    applyGains(0.18);
    emit();
  }
}

export function setSoundscapeMaster(value: number) {
  state = { ...state, master: Math.max(0, Math.min(1, value)) };
  applyGains(0.14);
  emit();
}
