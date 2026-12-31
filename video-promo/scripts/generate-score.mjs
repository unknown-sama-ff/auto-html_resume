import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, 'public/audio/easy-resume-score.wav');
const sampleRate = 48000;
const seconds = 75;
const frameCount = sampleRate * seconds;
const left = new Float32Array(frameCount);
const right = new Float32Array(frameCount);
const midiHz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const beat = 60 / 82;
const chordDuration = beat * 8;
const chords = [
  [50, 53, 57, 60, 64],
  [46, 50, 53, 57, 62],
  [41, 45, 48, 52, 55],
  [48, 52, 55, 60, 62],
];
const notes = [];
for (let bar = 0; bar < Math.ceil(seconds / (beat * 4)); bar++) {
  const chord = chords[Math.floor(bar / 2) % chords.length];
  const start = bar * beat * 4;
  notes.push({ midi: chord[0] - 12, at: start, duration: beat * 3.6, gain: 0.11, kind: 'bass' });
  const pattern = [0, 2, 3, 1, 4, 2, 3, 1];
  for (let step = 0; step < pattern.length; step++) {
    const idx = pattern[step];
    notes.push({ midi: chord[idx] + (step > 5 ? 12 : 0), at: start + step * beat * 0.5, duration: beat * 1.65, gain: step === 0 || step === 4 ? 0.15 : 0.105, kind: 'plucky' });
  }
}

function addTone({ midi, at, duration, gain, kind }) {
  const start = Math.max(0, Math.floor(at * sampleRate));
  const end = Math.min(frameCount, Math.floor((at + duration) * sampleRate));
  const frequency = midiHz(midi);
  const pan = 0.32 + ((midi * 17) % 37) / 100;
  for (let i = start; i < end; i++) {
    const t = (i - start) / sampleRate;
    const progress = t / duration;
    const attack = Math.min(1, t / (kind === 'bass' ? 0.5 : 0.018));
    const release = Math.min(1, (duration - t) / (kind === 'bass' ? 0.9 : 0.42));
    const envelope = attack * Math.max(0, release) * (kind === 'bass' ? 0.72 + 0.28 * Math.sin(Math.PI * progress) : Math.exp(-t * 1.55));
    const vibrato = Math.sin(2 * Math.PI * 0.22 * t) * (kind === 'bass' ? 0.0015 : 0.0025);
    const phase = 2 * Math.PI * frequency * (t + vibrato * t);
    const tone = kind === 'bass'
      ? Math.sin(phase) * 0.8 + Math.sin(phase * 2) * 0.18
      : Math.sin(phase) * 0.68 + Math.sin(phase * 2.01) * 0.2 + Math.sin(phase * 3.98) * 0.07;
    const sample = tone * envelope * gain;
    left[i] += sample * (1 - pan * 0.45);
    right[i] += sample * (0.55 + pan * 0.45);
  }
}

for (const note of notes) addTone(note);

// Soft tonal swells mark the scan, edit, and final reveal without competing with speech.
for (const { at, midi, duration } of [
  { at: 12.1, midi: 74, duration: 1.35 },
  { at: 28.3, midi: 77, duration: 1.55 },
  { at: 55.2, midi: 81, duration: 1.8 },
]) {
  const start = Math.floor(at * sampleRate);
  const end = Math.min(frameCount, start + Math.floor(duration * sampleRate));
  const frequency = midiHz(midi);
  for (let i = start; i < end; i++) {
    const p = (i - start) / (end - start);
    const envelope = Math.sin(Math.PI * p) ** 1.4;
    const glide = frequency * (1 - 0.12 * (1 - p));
    const sample = Math.sin(2 * Math.PI * glide * (i - start) / sampleRate) * envelope * 0.035;
    left[i] += sample * 0.72;
    right[i] += sample;
  }
}

const data = Buffer.alloc(frameCount * 4);
for (let i = 0; i < frameCount; i++) {
  const fadeIn = Math.min(1, i / (sampleRate * 2));
  const fadeOut = Math.min(1, (frameCount - i) / (sampleRate * 4));
  const envelope = Math.min(fadeIn, fadeOut);
  const l = Math.tanh(left[i] * envelope * 1.45) * 0.84;
  const r = Math.tanh(right[i] * envelope * 1.45) * 0.84;
  data.writeInt16LE(Math.round(l * 32767), i * 4);
  data.writeInt16LE(Math.round(r * 32767), i * 4 + 2);
}

const header = Buffer.alloc(44);
header.write('RIFF', 0);
header.writeUInt32LE(36 + data.length, 4);
header.write('WAVE', 8);
header.write('fmt ', 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(2, 22);
header.writeUInt32LE(sampleRate, 24);
header.writeUInt32LE(sampleRate * 4, 28);
header.writeUInt16LE(4, 32);
header.writeUInt16LE(16, 34);
header.write('data', 36);
header.writeUInt32LE(data.length, 40);
await mkdir(dirname(output), { recursive: true });
await writeFile(output, Buffer.concat([header, data]));
process.stdout.write(`Wrote ${output} (${seconds}s, ${Math.round((header.length + data.length) / 1024 / 1024)} MiB)\n`);
