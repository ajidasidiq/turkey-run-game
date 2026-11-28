// Gobble Run — all sound, synthesised live with WebAudio.
// No audio files ship with the game: every gobble, thud, alarm and banjo
// pluck is an oscillator, so the game stays silent on disk and loud in play.

export function createAudio() {
  let ctx = null;
  let muted = false;
  let musicTimer = 0;
  let musicStep = 0;

  // A cheerful plucky banjo-ish loop in C major pentatonic, one note a beat.
  const MELODY = [523, 659, 784, 659, 880, 784, 659, 587, 523, 587, 659, 784, 659, 523, 392, 523];
  const BASS = [131, 131, 175, 131, 196, 175, 131, 98];

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, when = 0, lowpass = 1200) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ac.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(t0);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    gobble() {
      // Two honks, the second higher: the turkey's signature.
      tone(320, 0.09, 'sawtooth', 0.16, 0, 260);
      tone(420, 0.11, 'sawtooth', 0.16, 0.1, 330);
    },
    jump() {
      noise(0.14, 0.1, 0, 2400);
      tone(300, 0.12, 'sine', 0.08, 0, 520);
    },
    slide() {
      noise(0.18, 0.12, 0, 900);
    },
    thud() {
      noise(0.16, 0.28, 0, 500);
      tone(90, 0.18, 'sine', 0.25, 0, 45);
    },
    pickup() {
      tone(880, 0.08, 'triangle', 0.14);
      tone(1318, 0.12, 'triangle', 0.14, 0.07);
    },
    feather() {
      tone(659, 0.1, 'triangle', 0.14);
      tone(880, 0.1, 'triangle', 0.14, 0.08);
      tone(1175, 0.16, 'triangle', 0.14, 0.16);
    },
    spotted() {
      // Alarm sting: the farmer has seen the turkey.
      tone(220, 0.16, 'square', 0.12, 0, 330);
      tone(330, 0.16, 'square', 0.12, 0.14, 440);
      tone(440, 0.22, 'square', 0.12, 0.28, 220);
    },
    sizzle() {
      noise(0.3, 0.06, 0, 5200);
    },
    dash() {
      noise(0.2, 0.14, 0, 3600);
    },
    caught() {
      tone(392, 0.25, 'sawtooth', 0.16, 0, 196);
      tone(311, 0.25, 'sawtooth', 0.16, 0.22, 155);
      tone(233, 0.5, 'sawtooth', 0.16, 0.44, 110);
    },
    escaped() {
      // A little victory arpeggio.
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.16, i * 0.11));
      tone(1319, 0.4, 'triangle', 0.14, 0.46);
    },
    heartbeat() {
      tone(70, 0.1, 'sine', 0.22);
      tone(70, 0.12, 'sine', 0.18, 0.16);
    },
    // Call every frame while playing: steps the banjo loop.
    updateMusic(dt, playing) {
      if (muted || !playing) return;
      const ac = ensure();
      if (!ac) return;
      musicTimer -= dt;
      if (musicTimer <= 0) {
        musicTimer = 0.21;
        const note = MELODY[musicStep % MELODY.length];
        const bass = BASS[Math.floor(musicStep / 2) % BASS.length];
        tone(note, 0.19, 'triangle', 0.07);
        if (musicStep % 2 === 0) tone(bass, 0.3, 'sine', 0.09);
        musicStep++;
      }
    },
  };
}
