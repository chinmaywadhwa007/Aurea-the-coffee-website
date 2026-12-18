/**
 * Lightweight, zero-asset Web Audio synthesizer dedicated to the
 * Interactive "Hold-to-Pour" Brew Studio (gooseneck pour stream + 9-bar espresso pull + score chime).
 */

export type PourStudioMode = 'espresso' | 'v60';

let ctx: AudioContext | null = null;
let noiseBuf: AudioBuffer | null = null;
let activeStopper: (() => void) | null = null;

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (!noiseBuf && ctx) {
    const len = Math.floor(ctx.sampleRate * 2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.05;
      b1 = 0.985 * b1 + white * 0.08;
      b2 = 0.95 * b2 + white * 0.14;
      data[i] = (b0 + b1 + b2 + white * 0.06) * 0.25;
    }
    noiseBuf = buf;
  }
  return ctx;
}

export function startHoldSound(mode: PourStudioMode) {
  stopHoldSound();
  const audio = ensureContext();
  if (!audio || !noiseBuf) return;

  if (audio.state === 'suspended') {
    void audio.resume();
  }

  const now = audio.currentTime;
  const outGain = audio.createGain();
  outGain.gain.setValueAtTime(0.0001, now);
  outGain.gain.linearRampToValueAtTime(mode === 'espresso' ? 0.22 : 0.26, now + 0.16);
  outGain.connect(audio.destination);

  const nodesToStop: AudioScheduledSourceNode[] = [];

  if (mode === 'espresso') {
    // Warm 9-bar vibration pump hum (soft low triangle + subtle 2nd harmonic)
    const pump = audio.createOscillator();
    pump.type = 'triangle';
    pump.frequency.setValueAtTime(52, now);
    pump.frequency.linearRampToValueAtTime(64, now + 0.5);

    const pumpLp = audio.createBiquadFilter();
    pumpLp.type = 'lowpass';
    pumpLp.frequency.value = 140;

    const pumpGain = audio.createGain();
    pumpGain.gain.value = 0.34;
    pump.connect(pumpLp).connect(pumpGain).connect(outGain);
    pump.start(now);
    nodesToStop.push(pump);

    // Syrupy espresso extraction trickle hiss
    const hiss = audio.createBufferSource();
    hiss.buffer = noiseBuf;
    hiss.loop = true;
    const hissBp = audio.createBiquadFilter();
    hissBp.type = 'bandpass';
    hissBp.frequency.value = 1450;
    hissBp.Q.value = 1.4;
    const hissGain = audio.createGain();
    hissGain.gain.value = 0.45;
    hiss.connect(hissBp).connect(hissGain).connect(outGain);
    hiss.start(now);
    nodesToStop.push(hiss);
  } else {
    // Serene gooseneck V60 water stream
    const stream = audio.createBufferSource();
    stream.buffer = noiseBuf;
    stream.loop = true;

    const bp = audio.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(860, now);
    bp.frequency.linearRampToValueAtTime(1120, now + 0.4);
    bp.Q.value = 1.7;

    const body = audio.createBiquadFilter();
    body.type = 'peaking';
    body.frequency.value = 390;
    body.gain.value = 5.5;

    stream.connect(bp).connect(body).connect(outGain);
    stream.start(now);
    nodesToStop.push(stream);
  }

  activeStopper = () => {
    try {
      const stopAt = audio.currentTime;
      outGain.gain.cancelScheduledValues(stopAt);
      outGain.gain.setValueAtTime(Math.max(0.0001, outGain.gain.value), stopAt);
      outGain.gain.exponentialRampToValueAtTime(0.0001, stopAt + 0.14);
      window.setTimeout(() => {
        nodesToStop.forEach((n) => {
          try {
            n.stop();
          } catch {
            // Already stopped
          }
        });
        outGain.disconnect();
      }, 170);
    } catch {
      // Ignore cleanup errors
    }
  };
}

export function stopHoldSound() {
  if (activeStopper) {
    const fn = activeStopper;
    activeStopper = null;
    fn();
  }
}

export function playStudioChime(kind: 'bloom' | 'sweetspot' | 'done') {
  const audio = ensureContext();
  if (!audio) return;
  if (audio.state === 'suspended') {
    void audio.resume();
  }

  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = 'sine';

  if (kind === 'bloom') {
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.16);
  } else if (kind === 'sweetspot') {
    osc.frequency.setValueAtTime(659.25, now);
    osc.frequency.exponentialRampToValueAtTime(987.77, now + 0.18);
  } else {
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.14);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.06, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

  osc.connect(gain).connect(audio.destination);
  osc.start(now);
  osc.stop(now + 0.45);
}
