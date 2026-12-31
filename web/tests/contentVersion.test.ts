import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { V8ManifestSchema } from '../src/types/v8';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packsDir = path.resolve(__dirname, '../public/packs');

describe('A3 V8 contentVersions hash integrity across all packs', () => {
  it('embeds deterministic SHA-256 content hashes in every V8 pack and syncs v8/manifest.json', () => {
    const rawManifest = JSON.parse(
      fs.readFileSync(path.join(packsDir, 'v8/manifest.json'), 'utf-8')
    );
    const manifest = V8ManifestSchema.parse(rawManifest);
    const hashPattern = /^(?:8|9|10)\.\d+\.\d+-[0-9a-f]{16}$/;

    expect(manifest.version).toMatch(hashPattern);

    const fileMap: Record<string, string> = {
      starter_public: 'starter_public.json',
      reading_vocab_core: 'reading_vocab_core.json',
      cat_placement: 'v8/cat_placement.json',
      ielts_guides: 'v8/ielts_guides.json',
      ielts_drills: 'v8/ielts_drills.json',
      paraphrase_bank: 'v8/paraphrase_bank.json',
      sentences_100: 'v8/sentences_100.json',
      clinic_spelling_units: 'v8/clinic_spelling_units.json',
    };

    const optionalV10FileMap: Record<string, string> = {
      course_catalog_index: 'v8/course_catalog_index.json',
      l2_grammar_course: 'v8/l2_grammar_course.json',
      l2_sound_spelling_course: 'v8/l2_sound_spelling_course.json',
      l2_morphology_paraphrase_course: 'v8/l2_morphology_paraphrase_course.json',
      ielts_listening_course: 'v8/ielts_listening_course.json',
      ielts_reading_course: 'v8/ielts_reading_course.json',
      ielts_writing_course: 'v8/ielts_writing_course.json',
      ielts_speaking_course: 'v8/ielts_speaking_course.json',
    };

    for (const [key, relFile] of Object.entries(optionalV10FileMap)) {
      if (manifest.contentVersions[key] || fs.existsSync(path.join(packsDir, relFile))) {
        fileMap[key] = relFile;
      }
    }

    for (const [key, relFile] of Object.entries(fileMap)) {
      const packJson = JSON.parse(fs.readFileSync(path.join(packsDir, relFile), 'utf-8')) as {
        version: string;
      };
      expect(packJson.version).toMatch(hashPattern);
      expect(manifest.contentVersions[key]).toBe(packJson.version);
    }
  });
});
