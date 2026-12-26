// Web Audio API offline siren & buzzer synthesizer for MDQ Radio Control

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (!audioCtx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        audioCtx = new AudioCtxClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  } catch (e) {
    console.warn('AudioContext not supported or blocked:', e);
    return null;
  }
}

/**
 * Plays a motorsport telemetry buzzer / race finish horn
 * Recreates a high-impact pitlane horn: dual oscillating saw/square waves
 */
export function playRaceFinishAlarm(volume: number = 0.8) {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(Math.max(0.1, Math.min(volume, 1.0)), now);
    masterGain.connect(ctx.destination);

    // Beep 1
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(880, now); // A5
    osc1.frequency.setValueAtTime(660, now + 0.25);
    osc1.frequency.setValueAtTime(880, now + 0.5);
    osc1.frequency.setValueAtTime(660, now + 0.75);

    gain1.gain.setValueAtTime(0.3, now);
    gain1.gain.exponentialRampToValueAtTime(0.01, now + 1.2);

    osc1.connect(gain1);
    gain1.connect(masterGain);

    osc1.start(now);
    osc1.stop(now + 1.2);

    // Sub-buzz for body
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(440, now);
    osc2.frequency.setValueAtTime(330, now + 0.25);
    osc2.frequency.setValueAtTime(440, now + 0.5);
    osc2.frequency.setValueAtTime(330, now + 0.75);

    gain2.gain.setValueAtTime(0.2, now);
    gain2.gain.exponentialRampToValueAtTime(0.01, now + 1.2);

    osc2.connect(gain2);
    gain2.connect(masterGain);

    osc2.start(now);
    osc2.stop(now + 1.2);
  } catch (err) {
    console.warn('Error playing audio alarm:', err);
  }
}

/**
 * Short operational UI beep for buttons & checkpoints
 */
export function playUiClickSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, now);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  } catch (err) {
    console.warn('UI sound failed:', err);
  }
}
