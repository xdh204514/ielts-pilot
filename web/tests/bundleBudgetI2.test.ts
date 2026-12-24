import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { describe, expect, it } from 'vitest';

const DIST_ASSETS = path.resolve(__dirname, '../dist/assets');

describe('I2 JS Bundle Budget & Code-Splitting Invariants', () => {
  it('keeps initial entry JS <= 250KB raw / <= 90KB gzip and every lazy/vendor chunk <= 200KB raw when dist exists', () => {
    if (!fs.existsSync(DIST_ASSETS)) {
      // Build budget is strictly gated post-build by scripts/check_bundle_budget.py in CI;
      // when dist/assets is present during test runs, enforce the exact same thresholds here.
      return;
    }
    const jsFiles = fs.readdirSync(DIST_ASSETS).filter((f) => f.endsWith('.js'));
    expect(jsFiles.length).toBeGreaterThanOrEqual(5); // verifies React.lazy code splitting produced multiple chunks

    const entries = jsFiles.filter((f) => f.startsWith('app-v7-'));
    expect(entries.length).toBe(1);

    for (const file of jsFiles) {
      const raw = fs.readFileSync(path.join(DIST_ASSETS, file));
      const rawKb = raw.byteLength / 1024;
      if (file.startsWith('app-v7-')) {
        const gzKb = zlib.gzipSync(raw, { level: 9 }).byteLength / 1024;
        expect(rawKb, `Entry ${file} raw KB`).toBeLessThanOrEqual(250);
        expect(gzKb, `Entry ${file} gzip KB`).toBeLessThanOrEqual(90);
      } else {
        expect(rawKb, `Chunk ${file} raw KB`).toBeLessThanOrEqual(200);
      }
    }
  });
});
