import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const probe = resolve(root, 'node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe');
function pictureHashes(name) {
  const result = spawnSync(probe, ['-v', 'error', '-select_streams', 'v:0', '-show_packets', '-show_data_hash', 'sha256', '-show_entries', 'packet=data_hash', '-of', 'json', resolve(root, `out/${name}`)], { encoding: 'utf8', maxBuffer: 5 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(result.stderr || String(result.error));
  return JSON.parse(result.stdout).packets.map(packet => packet.data_hash);
}
const original = pictureHashes('easy-resume-promo.mp4');
const final = pictureHashes('easy-resume-promo-narrated.mp4');
if (original.length !== 2250 || JSON.stringify(original) !== JSON.stringify(final)) throw new Error('Picture packets changed');
const timing = JSON.parse(readFileSync(resolve(root, 'out/narration-timing.json'), 'utf8'));
for (let i = 0; i < timing.cues.length; i++) {
  const cue = timing.cues[i];
  if (cue.start < 0 || cue.end > 75 || cue.end <= cue.start || (i > 0 && timing.cues[i - 1].end > cue.start)) throw new Error('Invalid or overlapping narration timing');
}
const report = { identicalPicturePackets: final.length, narrationCues: timing.cues.length, finalSpokenWordEndsAt: timing.cues.at(-1).end, durationSeconds: 75 };
writeFileSync(resolve(root, 'out/narration-verification.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
