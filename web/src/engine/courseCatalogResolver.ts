import type { AssessmentDimension, CefrLevelNum } from '../types/curriculum';

export type MasteryStageIndex = 1 | 2 | 3 | 4;

export interface CatExemptRule {
  dim: AssessmentDimension;
  minCefr: CefrLevelNum;
}

export interface ResolvedCourseRouteTarget {
  hash: string;
}

const a = (n: number) => ('0' + n).slice(-2),
  U = (n?: string | null) => (n || '').trim().toUpperCase(),
  c: Record<string, string> = {},
  s: Record<string, string> = {},
  g: Record<string, string> = {},
  m: Record<string, CatExemptRule> = {},
  w = 'grammar',
  p = 'spelling',
  I = 'vocab',
  G = 'listening',
  q = '?sub=',
  S0 = 'sound_' + p + q,
  L = 'P04 SP01 M00 G01 G03 G05 IL01 IL02 IS01 IS02 IS03 IS07 IL17 IR13 IW13 IS09 G09 G10 G11 G07 G06 G14'.split(
    ' '
  );

(
  [
    ['G', 14, w, w + '?'],
    ['P', 6, 'phonetics', S0 + 'connected&'],
    ['SP', 4, p, S0 + p + '&'],
    ['M', 0, 'morph', I + q + 'roots&'],
    ['PM', 0, 'para', I + q + 'paraphrase&'],
    ['IL', 17, G],
    ['IR', 13, 'reading'],
    ['IW', 13, 'writing'],
    ['IS', 9, 'speaking'],
  ] as Array<[string, number, string, string?]>
).map(([n, r, t, e]) => {
  for (let o = +!!r; o <= r; o++) {
    const k = a(o),
      i = n + k,
      u = i.toLowerCase(),
      d = 'atom:' + (e ? (r ? 'clinic:' : I + ':') : 'ielts:') + t + '_' + u;
    s[d] = s[u] = i;
    c[i] = d;
    g[i] = '#/' + (e ? 'foundation/' + e : 'benchmark/ielts/' + t + '?') + 'unit=';
    if (o < 13) {
      if (e)
        m[i] = {
          dim: (r ? (r > 9 ? t : G) : I) as AssessmentDimension,
          minCefr: (r > 9 && o < 6 && o % 2) || o * r === 16 ? 3 : 4,
        };
      if (r > 14) {
        if (o < 9) {
          s['l1.' + o] = L[o - 1];
          s['l6.' + o] = L[o + 7];
          s['l4.' + o] = 'IL' + a(o + 8);
        }
        s['l2.' + o] = L[o + 15] || 'IL0' + (o - 4);
        s['l3.' + o] = 'IR' + k;
        s['l5.' + o] = 'IW' + k;
      }
    }
  }
});

s.g10 = 'G07';
s.g11 = 'G04';
s.g12 = 'G13';

const S = (n?: string | null): string | undefined => {
  const r = U(n).toLowerCase(),
    t = r.replace(/^(?:atom:\w+:)?(?:spine_|phonetics_)?/, ''),
    e = /^(spell|out)_(..)/.exec(t);
  return (
    s[r] ||
    s[t.replace('_', '.')] ||
    (e
      ? e[1] < 's'
        ? 'G0' + (({ do: 1, ar: 2, te: 5 } as Record<string, number>)[e[2]] || 8)
        : ({ do: 'SP01', si: 'SP03', pl: 'SP04', da: 'IL02' } as Record<string, string>)[e[2]] ||
          'IL01'
      : undefined)
  );
};

export const V10_CAT_EXEMPT_RULES: Readonly<Record<string, CatExemptRule>> = m,
  resolveUnitToAtomId = (n?: string | null): string | undefined => c[U(n)],
  normalizeCanonicalUnitId = (n?: string | null): string | undefined => ((n = U(n)), c[n] && n),
  resolveLegacyLessonToUnitId = S,
  resolveAtomRouteTarget = (n: string, r?: number | null): ResolvedCourseRouteTarget | null => {
    const e = /^\s*atom:root:(\S+)/.exec(n || ''),
      u = S(n) || (e && 'root%3A' + e[1]);
    return u ? { hash: (g[u] || g.M00) + u + ([, 1, 1, 1, 1][r as number] ? '&stage=' + r : '') } : null;
  };
