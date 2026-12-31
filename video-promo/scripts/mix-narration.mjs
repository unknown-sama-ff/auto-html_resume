import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ffmpeg = resolve(root, 'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe');
const manifest = JSON.parse(readFileSync(resolve(root, 'scripts/narration.json'), 'utf8'));
const audioDir = resolve(root, 'public/audio');
const outputDir = resolve(root, 'out');
mkdirSync(outputDir, { recursive: true });
const rate = 48000;

function run(args, input) {
  const result = spawnSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', ...args], {
    input, maxBuffer: 64 * 1024 * 1024,
  });
  if (result.status !== 0) throw new Error(result.stderr?.toString() || String(result.error));
  return result.stdout;
}

function readPcm(wav) {
  if (wav.toString('ascii', 0, 4) !== 'RIFF') throw new Error('Expected a PCM WAV');
  for (let pos = 12; pos + 8 <= wav.length;) {
    const name = wav.toString('ascii', pos, pos + 4);
    const size = wav.readUInt32LE(pos + 4);
    if (name === 'data') {
      const data = wav.subarray(pos + 8, Math.min(wav.length, pos + 8 + size));
      return Float32Array.from({ length: Math.floor(data.length / 2) }, (_, i) => data.readInt16LE(i * 2) / 32768);
    }
    pos += 8 + size + (size % 2);
  }
  throw new Error('WAV contains no audio data');
}

function wav(samples, channels = 1) {
  const bytes = Buffer.alloc(44 + samples.length * 2);
  bytes.write('RIFF', 0); bytes.writeUInt32LE(bytes.length - 8, 4);
  bytes.write('WAVEfmt ', 8); bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20); bytes.writeUInt16LE(channels, 22);
  bytes.writeUInt32LE(rate, 24); bytes.writeUInt32LE(rate * channels * 2, 28);
  bytes.writeUInt16LE(channels * 2, 32); bytes.writeUInt16LE(16, 34);
  bytes.write('data', 36); bytes.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) bytes.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), 44 + i * 2);
  return bytes;
}

function trim(samples) {
  const threshold = 0.008;
  let start = samples.findIndex(value => Math.abs(value) > threshold);
  let end = samples.length - 1;
  while (end > start && Math.abs(samples[end]) <= threshold) end--;
  if (start < 0 || end - start < rate * 0.2) throw new Error('Silent or invalid speech clip');
  start = Math.max(0, start - Math.round(rate * 0.045));
  end = Math.min(samples.length, end + Math.round(rate * 0.12));
  return samples.slice(start, end);
}

const clips = manifest.cues.map(cue => ({ ...cue, samples: trim(readPcm(run([
  '-i', resolve(audioDir, `voice-clips/${cue.id}.mp3`), '-ar', String(rate), '-ac', '1', '-c:a', 'pcm_s16le', '-f', 'wav', 'pipe:1',
]))) }));

const windows = {
  opening: [1.4, 11.1],
  alignment: [12.1, 25.9],
  workflow: [28.1, 53.6],
};
const placements = [];
for (const [scene, [start, end]] of Object.entries(windows)) {
  const group = clips.filter(cue => cue.scene === scene);
  const gap = 0.38;
  const rawDuration = group.reduce((sum, cue) => sum + cue.samples.length / rate, 0);
  const tempo = Math.max(1, rawDuration / (end - start - gap * (group.length - 1)));
  if (tempo > 1.4) throw new Error(`Rewrite ${scene}: tempo ${tempo.toFixed(2)} would rush the narration`);
  let cursor = start;
  for (const cue of group) {
    const samples = tempo > 1.001 ? readPcm(run([
      '-i', 'pipe:0', '-af', `atempo=${tempo}`, '-ar', String(rate), '-ac', '1', '-c:a', 'pcm_s16le', '-f', 'wav', 'pipe:1',
    ], wav(cue.samples))) : cue.samples;
    placements.push({ ...cue, samples, start: cursor, end: cursor + samples.length / rate, tempo });
    cursor += samples.length / rate + gap;
  }
}
for (const [cue, start] of clips.filter(cue => cue.scene === 'closing').map((cue, i) => [cue, [57.4, 61.5, 68.2][i]])) {
  placements.push({ ...cue, start, end: start + cue.samples.length / rate, tempo: 1 });
}

const narration = new Float32Array(rate * manifest.duration);
for (const cue of placements) {
  let sum = 0, peak = 0;
  for (const sample of cue.samples) { sum += sample * sample; peak = Math.max(peak, Math.abs(sample)); }
  const gain = Math.min(0.14 / Math.sqrt(sum / cue.samples.length), 0.85 / peak);
  const offset = Math.round(cue.start * rate);
  if (offset + cue.samples.length > narration.length) throw new Error('Narration exceeds the film');
  for (let i = 0; i < cue.samples.length; i++) {
    const fade = Math.min(1, i / (rate * 0.006), (cue.samples.length - 1 - i) / (rate * 0.012));
    narration[offset + i] += cue.samples[i] * gain * fade;
  }
}
writeFileSync(resolve(audioDir, 'easy-resume-narration.wav'), wav(narration));

const score = readPcm(readFileSync(resolve(audioDir, 'easy-resume-score.wav')));
if (score.length !== narration.length * 2) throw new Error('Music must be 75-second stereo 48 kHz PCM');
const mix = new Float32Array(score.length);
for (let i = 0; i < narration.length; i++) {
  const t = i / rate;
  let duck = 0;
  for (const cue of placements) {
    if (t >= cue.start - 0.22 && t <= cue.end + 0.7) {
      duck = Math.max(duck, Math.min(1, (t - cue.start + 0.22) / 0.22, (cue.end + 0.7 - t) / 0.7));
    }
  }
  const musicGain = 0.48 - 0.34 * duck;
  mix[i * 2] = score[i * 2] * musicGain + narration[i];
  mix[i * 2 + 1] = score[i * 2 + 1] * musicGain + narration[i];
}

run(['-y', '-i', 'pipe:0', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=9', '-ar', String(rate), '-c:a', 'pcm_s16le', resolve(audioDir, 'easy-resume-mix.wav')], wav(mix, 2));

const timestamp = value => {
  const ms = Math.round(value * 1000);
  return `${String(Math.floor(ms / 3600000)).padStart(2, '0')}:${String(Math.floor(ms / 60000) % 60).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`;
};
writeFileSync(resolve(outputDir, 'easy-resume-narration.srt'), placements.map((cue, i) => `${i + 1}\n${timestamp(cue.start)} --> ${timestamp(cue.end)}\n${cue.text}\n`).join('\n'));
const report = placements.map(({ samples, ...cue }) => ({ ...cue, start: +cue.start.toFixed(3), end: +cue.end.toFixed(3), tempo: +cue.tempo.toFixed(3) }));
writeFileSync(resolve(outputDir, 'narration-timing.json'), JSON.stringify({ provider: manifest.provider, duration: manifest.duration, cues: report }, null, 2));
console.log(JSON.stringify(report, null, 2));
console.log('Wrote standalone narration, ducked music mix, subtitles and timing report.');
