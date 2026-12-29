import { describe, expect, it } from 'vitest';
import { extractAndRepairJson } from '../src/engine/parseDirtyAiJson';
import { parseDirtyEssayReviewText } from '../src/providers/aiCoach';

describe('V9 PR-1.2 — Native JSON Pass-Through First & Lossless Chinese Punctuation Parsing', () => {
  it('parses {"comment": "忌写“优点：省时，缺点：费钱”"} 100% losslessly in bare, fenced, and prose-wrapped JSON', () => {
    const rawValid = '{"comment": "忌写“优点：省时，缺点：费钱”"}';

    // 1) Bare valid JSON
    expect(extractAndRepairJson(rawValid)).toEqual({
      comment: '忌写“优点：省时，缺点：费钱”',
    });

    // 2) Inside ```json ... ``` fence with surrounding chatbot prose
    const fenced = [
      '好的，以下是为您生成的批改 JSON：',
      '```json',
      '{"comment": "忌写“优点：省时，缺点：费钱”"}',
      '```',
      '如有疑问可以继续追问！',
    ].join('\n');
    expect(extractAndRepairJson(fenced)).toEqual({
      comment: '忌写“优点：省时，缺点：费钱”',
    });

    // 3) Wrapped in leading/trailing prose without markdown fences
    const proseWrapped = '批改结果如下：{"comment": "忌写“优点：省时，缺点：费钱”"} 以上供参考。';
    expect(extractAndRepairJson(proseWrapped)).toEqual({
      comment: '忌写“优点：省时，缺点：费钱”',
    });
  });

  it('preserves full-width quotes and colons inside 4-dimension IELTS essay review schemas', () => {
    const reviewPayload = JSON.stringify({
      overallBand: '6.5',
      trOrTa: {
        band: '6.5',
        comment: '忌写“优点：省时，缺点：费钱”这类口号式列举，应展开具体因果链。',
        evidence: 'Public transit saves time and cuts costs.',
      },
      cc: {
        band: '6.5',
        comment: '过渡词切忌生硬堆砌“第一：……第二：……”。',
        evidence: 'Firstly, it is fast.',
      },
      lr: {
        band: '6.5',
        comment: '词伙自然',
        evidence: 'alleviate urban congestion',
      },
      gra: {
        band: '6.5',
        comment: '从句准确',
        evidence: 'while reducing emissions',
      },
      recommendedCollocations: [{ phrase: 'curb carbon emissions', zh: '遏制碳排放' }],
    });

    const parsed = parseDirtyEssayReviewText(`\`\`\`json\n${reviewPayload}\n\`\`\``);
    expect(parsed.trOrTa.comment).toBe(
      '忌写“优点：省时，缺点：费钱”这类口号式列举，应展开具体因果链。'
    );
    expect(parsed.cc.comment).toBe('过渡词切忌生硬堆砌“第一：……第二：……”。');
  });

  it('still repairs genuinely dirty AI JSON (trailing commas, unquoted keys, mobile-IME full-width delimiters)', () => {
    // Trailing comma + inline comment + inner Chinese quotes preserved!
    const dirtyTrailing = `
      \`\`\`json
      {
        // AI inline comment
        comment: "忌写“优点：省时，缺点：费钱”",
        overallBand: '6.5',
      }
      \`\`\`
    `;
    expect(extractAndRepairJson(dirtyTrailing)).toEqual({
      comment: '忌写“优点：省时，缺点：费钱”',
      overallBand: '6.5',
    });

    // Mobile-IME full-width structural quotes & colons
    const mobileImeDirty = '{“overallBand”：“7.0”，“comment”：“论证严密”}';
    expect(extractAndRepairJson(mobileImeDirty)).toEqual({
      overallBand: '7.0',
      comment: '论证严密',
    });

    // Empty input throws clear error
    expect(() => extractAndRepairJson('   ')).toThrow('粘贴内容为空');
  });
});
