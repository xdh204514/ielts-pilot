import { jsonrepair } from 'jsonrepair';
import type { z } from 'zod';

/**
 * Extracts JSON payload from messy web-AI clipboard text (e.g. Doubao, Kimi, ChatGPT)
 * that may contain leading/trailing prose, Markdown ```json fences, Chinese smart quotes,
 * inline comments, or trailing commas, then repairs & parses it.
 */
export function extractAndRepairJson(rawText: string): unknown {
  if (!rawText || !rawText.trim()) {
    throw new Error('粘贴内容为空，请先复制 AI 返回的结果');
  }

  let candidate = rawText.trim();

  // 1. Prefer fenced ```json ... ``` block if present
  const fenceMatch = candidate.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    candidate = fenceMatch[1].trim();
  } else {
    // 2. Otherwise slice from first '{' or '[' to matching last '}' or ']'
    const firstObj = candidate.indexOf('{');
    const lastObj = candidate.lastIndexOf('}');
    if (firstObj !== -1 && lastObj > firstObj) {
      candidate = candidate.slice(firstObj, lastObj + 1);
    }
  }

  // 3. Normalize full-width Chinese punctuation often injected by mobile IMEs / domestic chatbots
  const preCleaned = candidate
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/：\s*/g, ': ')
    .replace(/，\s*(?=["}\]\n])/g, ', ');

  const repaired = jsonrepair(preCleaned);
  return JSON.parse(repaired);
}

export function parseDirtyJsonWithSchema<T>(
  rawText: string,
  schema: z.ZodType<T, z.ZodTypeDef, unknown>
): T {
  const obj = extractAndRepairJson(rawText);
  return schema.parse(obj);
}
