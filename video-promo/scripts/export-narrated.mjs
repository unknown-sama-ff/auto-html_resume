import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ffmpeg = resolve(root, 'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe');
// Preserve the verified picture track and replace only the audio with the final mix.
const result = spawnSync(ffmpeg, [
  '-hide_banner', '-loglevel', 'error', '-y',
  '-i', resolve(root, 'out/easy-resume-promo.mp4'),
  '-i', resolve(root, 'public/audio/easy-resume-mix.wav'),
  '-map', '0:v:0', '-map', '1:a:0',
  '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
  '-t', '75', '-movflags', '+faststart',
  resolve(root, 'out/easy-resume-promo-narrated.mp4'),
], { encoding: 'utf8' });
if (result.status !== 0) throw new Error(result.stderr || String(result.error));
console.log('Wrote out/easy-resume-promo-narrated.mp4');
