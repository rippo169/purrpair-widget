import { ChimePreset } from '../types';

let activeAudioEl: HTMLAudioElement | null = null;
let activeLoopTimer: ReturnType<typeof setInterval> | null = null;
let audioCtx: AudioContext | null = null;

function getAudioCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

const PRESET_MELODIES: Record<ChimePreset, { notes: number[]; wave: OscillatorType; tempoMs: number }> = {
  'sakura-bell': {
    notes: [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25],
    wave: 'sine',
    tempoMs: 260,
  },
  'cozy-musicbox': {
    notes: [440, 554.37, 659.25, 880, 659.25, 554.37, 587.33],
    wave: 'triangle',
    tempoMs: 280,
  },
  'pixel-dawn': {
    notes: [392, 493.88, 587.33, 783.99, 587.33, 783.99],
    wave: 'square',
    tempoMs: 210,
  },
  'gentle-lofi': {
    notes: [329.63, 392, 493.88, 587.33, 493.88, 392],
    wave: 'sine',
    tempoMs: 340,
  },
};

export function playPresetOnce(preset: ChimePreset, volume = 0.65): void {
  try {
    const ctx = getAudioCtx();
    const spec = PRESET_MELODIES[preset] || PRESET_MELODIES['sakura-bell'];
    const now = ctx.currentTime;

    spec.notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = spec.wave;
      osc.frequency.setValueAtTime(freq, now + (idx * spec.tempoMs) / 1000);

      const start = now + (idx * spec.tempoMs) / 1000;
      const dur = (spec.tempoMs / 1000) * 1.15;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.02, volume * 0.28), start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    });
  } catch {
    // Ignore audio context autoplay restrictions
  }
}

export async function startAlarmPlayback(opts: {
  soundType: 'preset' | 'local';
  presetId: ChimePreset;
  localFilePath?: string;
  volume?: number;
}): Promise<void> {
  stopAlarmPlayback();
  const vol = typeof opts.volume === 'number' ? opts.volume : 0.7;

  if (opts.soundType === 'local' && opts.localFilePath && window.purrpairAPI) {
    try {
      const url = await window.purrpairAPI.getAudioUrl(opts.localFilePath);
      const audio = new Audio(url);
      audio.loop = true;
      audio.volume = vol;
      activeAudioEl = audio;
      await audio.play();
      return;
    } catch {
      // Gracefully fall back to cozy preset chime if local file missing
    }
  }

  playPresetOnce(opts.presetId, vol);
  activeLoopTimer = setInterval(() => {
    playPresetOnce(opts.presetId, vol);
  }, 2800);
}

export function stopAlarmPlayback(): void {
  if (activeLoopTimer) {
    clearInterval(activeLoopTimer);
    activeLoopTimer = null;
  }
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl.currentTime = 0;
    activeAudioEl = null;
  }
}
