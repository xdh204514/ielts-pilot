import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { CurriculumManifestV6Schema } from '../src/types/curriculum';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packsDir = path.resolve(__dirname, '../public/packs');

describe('A3 contentVersions hash integrity across all packs', () => {
  it('embeds deterministic SHA-256 content hashes in every pack and syncs manifest.contentVersions', () => {
    const rawManifest = JSON.parse(
      fs.readFileSync(path.join(packsDir, 'v6/manifest.json'), 'utf-8')
    );
    const manifest = CurriculumManifestV6Schema.parse(rawManifest);
    const hashPattern = /^7\.\d+\.\d+-[0-9a-f]{16}$/;

    expect(manifest.version).toMatch(hashPattern);

    const fileMap: Record<keyof typeof manifest.contentVersions, string> = {
      starter_public: 'starter_public.json',
      reading_vocab_core: 'reading_vocab_core.json',
      stage_1: 'v6/stage_1.json',
      stage_2: 'v6/stage_2.json',
      stage_3: 'v6/stage_3.json',
      stage_4: 'v6/stage_4.json',
      stage_5: 'v6/stage_5.json',
      stage_6: 'v6/stage_6.json',
      paraphrase_bank: 'v6/paraphrase_bank.json',
      sentences_100: 'v6/sentences_100.json',
    };

    for (const [key, relFile] of Object.entries(fileMap) as Array<
      [keyof typeof manifest.contentVersions, string]
    >) {
      const packJson = JSON.parse(fs.readFileSync(path.join(packsDir, relFile), 'utf-8')) as {
        version: string;
      };
      expect(packJson.version).toMatch(hashPattern);
      expect(manifest.contentVersions[key]).toBe(packJson.version);
    }
  });
});
