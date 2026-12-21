// Synthesized WebAudio for the observatory: brass clicks, lock clanks, wave ambience.
// No audio files, no network: every sound is built from oscillators and filtered noise.

let audioContext = null;
let waveAmbienceStarted = false;

export function unlockAudioOnFirstGesture() {
  if (!audioContext) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) audioContext = new AudioCtor();
  }
  if (audioContext && audioContext.state === "suspended") audioContext.resume();
  if (audioContext && !waveAmbienceStarted) startWaveAmbience();
}

function tone({ frequency, endFrequency, seconds, type = "sine", gain = 0.16, delay = 0 }) {
  if (!audioContext) return;
  const start = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + seconds);
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(gain, start + 0.012);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  oscillator.connect(envelope).connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds + 0.05);
}

export function playBrassClick() {
  tone({ frequency: 1900, endFrequency: 1200, seconds: 0.07, type: "triangle", gain: 0.12 });
  tone({ frequency: 640, seconds: 0.05, type: "square", gain: 0.04 });
}

export function playKeypadBeep(digit) {
  tone({ frequency: 520 + digit * 45, seconds: 0.11, type: "sine", gain: 0.13 });
}

export function playLockClank() {
  tone({ frequency: 220, endFrequency: 90, seconds: 0.32, type: "square", gain: 0.14 });
  tone({ frequency: 1350, endFrequency: 700, seconds: 0.18, type: "triangle", gain: 0.1, delay: 0.03 });
  tone({ frequency: 880, seconds: 0.4, type: "sine", gain: 0.08, delay: 0.1 });
}

export function playLockRefusal() {
  tone({ frequency: 160, endFrequency: 110, seconds: 0.28, type: "sawtooth", gain: 0.09 });
  tone({ frequency: 150, endFrequency: 100, seconds: 0.3, type: "sawtooth", gain: 0.09, delay: 0.16 });
}

export function playDrawerCreak() {
  tone({ frequency: 300, endFrequency: 520, seconds: 0.45, type: "sawtooth", gain: 0.035 });
  tone({ frequency: 180, endFrequency: 260, seconds: 0.5, type: "triangle", gain: 0.05, delay: 0.05 });
}

export function playCrankRatchet() {
  for (let i = 0; i < 7; i++) {
    tone({ frequency: 900 - i * 60, seconds: 0.05, type: "square", gain: 0.06, delay: i * 0.11 });
  }
  tone({ frequency: 140, endFrequency: 70, seconds: 0.7, type: "triangle", gain: 0.16, delay: 0.8 });
}

export function playEscapeFanfare() {
  [392, 494, 587, 784].forEach((frequency, i) =>
    tone({ frequency, seconds: 0.55, type: "triangle", gain: 0.13, delay: i * 0.16 }));
}

export function startWaveAmbience() {
  if (!audioContext || waveAmbienceStarted) return;
  waveAmbienceStarted = true;
  const seconds = 4;
  const buffer = audioContext.createBuffer(1, audioContext.sampleRate * seconds, audioContext.sampleRate);
  const samples = buffer.getChannelData(0);
  let smoothed = 0;
  for (let i = 0; i < samples.length; i++) {
    smoothed = smoothed * 0.98 + (Math.random() * 2 - 1) * 0.02;
    samples[i] = smoothed * 3.2;
  }
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = audioContext.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const swell = audioContext.createGain();
  swell.gain.value = 0.05;
  const lfo = audioContext.createOscillator();
  lfo.frequency.value = 0.11;
  const lfoDepth = audioContext.createGain();
  lfoDepth.gain.value = 0.028;
  lfo.connect(lfoDepth).connect(swell.gain);
  source.connect(filter).connect(swell).connect(audioContext.destination);
  source.start();
  lfo.start();
}
