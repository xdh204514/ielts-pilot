#!/usr/bin/env node
/**
 * Generate WAV audio files using official `kokoro-js` (Apache-2.0, Kokoro-82M ONNX).
 * Loads from pre-fetched local cache (`scripts/resources/fetch/cache/models/onnx-community/Kokoro-82M-v1.0-ONNX`)
 * so generation is 100% deterministic and offline-safe. Build-machine only.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const toolsBase = path.resolve(__dirname, '../fetch/tools/node_modules');
const cacheModels = path.resolve(__dirname, '../fetch/cache/models');

const { env } = await import(pathToFileURL(path.join(toolsBase, '@huggingface/transformers/dist/transformers.node.mjs')).href);
env.localModelPath = cacheModels;
env.allowRemoteModels = false;
env.allowLocalModels = true;

const { KokoroTTS } = await import(pathToFileURL(path.join(toolsBase, 'kokoro-js/dist/kokoro.js')).href);

const args = process.argv.slice(2);
const inIdx = args.indexOf('--in');
const dtypeIdx = args.indexOf('--dtype');
const dtype = dtypeIdx >= 0 ? args[dtypeIdx + 1] : 'q8';

if (inIdx < 0 || !args[inIdx + 1]) {
  console.error('Usage: node kokoro_gen.mjs --in jobs.json [--dtype q8|fp32]');
  process.exit(2);
}

const jobs = JSON.parse(fs.readFileSync(args[inIdx + 1], 'utf8'));
console.error(`[kokoro] Loading local onnx-community/Kokoro-82M-v1.0-ONNX (dtype=${dtype})...`);
const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
  dtype,
  device: 'cpu',
});

let done = 0;
let skipped = 0;
for (const job of jobs) {
  fs.mkdirSync(path.dirname(job.outWav), { recursive: true });
  if (fs.existsSync(job.outWav) && fs.statSync(job.outWav).size > 1000 && !job.force) {
    skipped += 1;
    continue;
  }
  const audio = await tts.generate(job.text, {
    voice: job.voice,
    speed: job.speed ?? 1.0,
  });
  await audio.save(job.outWav);
  done += 1;
  if (done % 20 === 0 || done === jobs.length - skipped) {
    console.error(`[kokoro] generated ${done}/${jobs.length - skipped} (skipped ${skipped})`);
  }
}
console.log(JSON.stringify({ ok: true, generated: done, skipped, total: jobs.length }));
