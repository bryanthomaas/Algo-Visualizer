let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let lastToneTime = 0;
let pendingInitTimer: number | null = null;

// Pentatonic Scale (C4 to Eb6)
const PENTATONIC_SCALE = [
  261.63, // C4
  311.13, // Eb4
  349.23, // F4
  392.00, // G4
  466.16, // Bb4
  523.25, // C5
  622.25, // Eb5
  698.46, // F5
  783.99, // G5
  932.33, // Bb5
  1046.50, // C6
  1244.51  // Eb6
];

const ensureAudioContext = () => {
  if (typeof window === 'undefined') return;
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtx = new AudioContextClass();
      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  } catch {}
};

export const initAudio = () => {
  if (typeof window === 'undefined') return;
  if (audioCtx) {
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return;
  }
  if (pendingInitTimer !== null) return;
  pendingInitTimer = window.setTimeout(() => {
    pendingInitTimer = null;
    ensureAudioContext();
  }, 350);
};

/**
 * Plays a tonal chime based on normalized progress (0.0 to 1.0).
 * Throttled to prevent audio thread starvation and GC pressure during fast steps.
 */
export const playTone = (progress: number, volume: number = 0.08) => {
  if (!audioCtx || !masterGain || audioCtx.state === 'suspended') return;

  const now = audioCtx.currentTime;
  if (now - lastToneTime < 0.04) return;
  lastToneTime = now;

  const clampedProgress = Math.max(0, Math.min(1, progress));
  const scaleIndex = Math.min(
    Math.floor(clampedProgress * PENTATONIC_SCALE.length),
    PENTATONIC_SCALE.length - 1
  );
  const freq = PENTATONIC_SCALE[scaleIndex];

  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    const overtone = audioCtx.createOscillator();
    const overtoneGain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    // Soft attack and decaying exponential envelope
    const duration = 0.16;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    overtoneGain.gain.setValueAtTime(0.0005, now);
    overtoneGain.gain.linearRampToValueAtTime(volume * 0.25, now + 0.01);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.7);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    gain.connect(masterGain);
    overtoneGain.connect(masterGain);

    osc.onended = () => {
      try {
        osc.disconnect();
        overtone.disconnect();
        gain.disconnect();
        overtoneGain.disconnect();
      } catch {}
    };

    osc.start(now);
    overtone.start(now);

    osc.stop(now + duration);
    overtone.stop(now + duration);
  } catch {}
};

/**
 * Plays a triumphant harmonic chord upon target reached or array sorted
 */
export const playSuccessChord = () => {
  if (!audioCtx || !masterGain || audioCtx.state === 'suspended') {
    if (audioCtx?.state === 'suspended') audioCtx.resume().catch(() => {});
    return;
  }

  const chordNotes = [
    PENTATONIC_SCALE[0], // C4
    PENTATONIC_SCALE[3], // G4
    PENTATONIC_SCALE[5], // C5
    PENTATONIC_SCALE[7], // F5
    PENTATONIC_SCALE[8], // G5
    PENTATONIC_SCALE[10] // C6
  ];

  try {
    chordNotes.forEach((freq, idx) => {
      if (!audioCtx || !masterGain) return;
      const now = audioCtx.currentTime + idx * 0.05;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.07, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.onended = () => {
        try {
          osc.disconnect();
          gain.disconnect();
        } catch {}
      };

      osc.start(now);
      osc.stop(now + 0.85);
    });
  } catch {}
};
