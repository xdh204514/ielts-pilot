import { jsonrepair } from 'jsonrepair';
import type { z } from 'zod';

function sliceOuterJsonCandidate(input: string): string {
  const firstObj = input.indexOf('{');
  const lastObj = input.lastIndexOf('}');
  const hasObj = firstObj !== -1 && lastObj > firstObj;

  const firstArr = input.indexOf('[');
  const lastArr = input.lastIndexOf(']');
  const hasArr = firstArr !== -1 && lastArr > firstArr;

  if (hasObj && hasArr) {
    return firstArr < firstObj
      ? input.slice(firstArr, lastArr + 1)
      : input.slice(firstObj, lastObj + 1);
  }
  if (hasObj) return input.slice(firstObj, lastObj + 1);
  if (hasArr) return input.slice(firstArr, lastArr + 1);
  return input;
}

/**
 * Normalizes full-width mobile-IME delimiters ONLY outside valid ASCII `"..."` literals
 * so Chinese quotes/colons inside string values (e.g. `"忌写“优点：省时，缺点：费钱”"`) stay intact.
 */
function normalizeFullWidthDelimitersOutsideAsciiStrings(input: string): string {
  let out = '';
  let inAsciiDouble = false;
  let escaped = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (inAsciiDouble) {
      out += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inAsciiDouble = false;
      }
      continue;
    }

    if (ch === '"') {
      inAsciiDouble = true;
      out += ch;
    } else if (ch === '“' || ch === '”') {
      out += '"';
    } else if (ch === '‘' || ch === '’') {
      out += "'";
    } else if (ch === '：') {
      out += ': ';
    } else if (ch === '，') {
      out += ', ';
    } else {
      out += ch;
    }
  }
  return out;
}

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

  // Fast pass-through if raw text is already valid RFC 8259 JSON
  try {
    return JSON.parse(candidate);
  } catch {
    // Proceed to fence / outer bracket extraction
  }

  // 1. Prefer fenced ```json ... ``` block if present
  const fenceMatch = candidate.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    candidate = fenceMatch[1].trim();
  } else {
    // 2. Otherwise slice from first '{' or '[' to matching last '}' or ']'
    candidate = sliceOuterJsonCandidate(candidate);
  }

  // 3. Native JSON.parse pass-through FIRST before any punctuation normalization or jsonrepair
  try {
    return JSON.parse(candidate);
  } catch {
    // If fenced block had surrounding prose inside the fence, try outer slice native parse too
    const innerSliced = sliceOuterJsonCandidate(candidate);
    if (innerSliced !== candidate) {
      try {
        return JSON.parse(innerSliced);
      } catch {
        // Fall through to dirty JSON repair
      }
      candidate = innerSliced;
    }
  }

  // 4a. String-aware delimiter normalization + jsonrepair (preserves full-width quotes inside ASCII strings)
  try {
    const stringSafeCleaned = normalizeFullWidthDelimitersOutsideAsciiStrings(candidate);
    return JSON.parse(jsonrepair(stringSafeCleaned));
  } catch {
    // 4b. Final fallback: full-width Chinese punctuation replacement for severely malformed IME quotes
  }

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
