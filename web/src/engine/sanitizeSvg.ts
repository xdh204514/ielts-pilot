/**
 * Zero-dependency strict whitelist SVG sanitizer (V9 PR-1.2).
 *
 * Enforces an explicit geometric/text/gradient tag & presentation attribute allowlist
 * on both pack ingestion (`upsertCorpusPack`) and React DOM rendering (`WritingView`).
 * Works identically in browser/happy-dom (`DOMParser`) and Node (`sanitizeSvgMarkupFallback`).
 */

const CANONICAL_SVG_TAGS: Record<string, string> = {
  svg: 'svg',
  g: 'g',
  path: 'path',
  rect: 'rect',
  circle: 'circle',
  ellipse: 'ellipse',
  line: 'line',
  polyline: 'polyline',
  polygon: 'polygon',
  text: 'text',
  tspan: 'tspan',
  defs: 'defs',
  lineargradient: 'linearGradient',
  radialgradient: 'radialGradient',
  stop: 'stop',
  clippath: 'clipPath',
  mask: 'mask',
  pattern: 'pattern',
  marker: 'marker',
  symbol: 'symbol',
  use: 'use',
  title: 'title',
  desc: 'desc',
};

const SAFE_SVG_ATTR_LIST = [
  // Core & geometry
  'id',
  'class',
  'style',
  'xmlns',
  'xmlns:xlink',
  'version',
  'viewBox',
  'preserveAspectRatio',
  'width',
  'height',
  'x',
  'y',
  'dx',
  'dy',
  'rx',
  'ry',
  'r',
  'cx',
  'cy',
  'x1',
  'y1',
  'x2',
  'y2',
  'fx',
  'fy',
  'fr',
  'd',
  'points',
  'pathLength',
  'transform',
  'transform-origin',
  // Paint, stroke, fill & presentation
  'fill',
  'fill-opacity',
  'fill-rule',
  'stroke',
  'stroke-width',
  'stroke-opacity',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-miterlimit',
  'stroke-dasharray',
  'stroke-dashoffset',
  'opacity',
  'color',
  'stop-color',
  'stop-opacity',
  'paint-order',
  'vector-effect',
  'shape-rendering',
  'display',
  'visibility',
  'overflow',
  // Typography
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'font-variant',
  'text-anchor',
  'dominant-baseline',
  'alignment-baseline',
  'baseline-shift',
  'letter-spacing',
  'word-spacing',
  'text-decoration',
  'direction',
  'writing-mode',
  'textLength',
  'lengthAdjust',
  'rotate',
  // Gradients, patterns, clips, masks, markers & local fragment references
  'offset',
  'gradientUnits',
  'gradientTransform',
  'spreadMethod',
  'patternUnits',
  'patternContentUnits',
  'patternTransform',
  'clip-path',
  'clip-rule',
  'clipPathUnits',
  'mask',
  'maskUnits',
  'maskContentUnits',
  'marker-start',
  'marker-mid',
  'marker-end',
  'markerWidth',
  'markerHeight',
  'markerUnits',
  'orient',
  'refX',
  'refY',
  'href',
  'xlink:href',
  // Accessibility
  'role',
  'aria-label',
  'aria-labelledby',
  'aria-describedby',
  'aria-hidden',
  'focusable',
] as const;

const CANONICAL_SVG_ATTRS: Record<string, string> = Object.fromEntries(
  SAFE_SVG_ATTR_LIST.map((attr) => [attr.toLowerCase(), attr])
);

const SAFE_SVG_STYLE_PROPS = new Set<string>([
  'fill',
  'fill-opacity',
  'fill-rule',
  'stroke',
  'stroke-width',
  'stroke-opacity',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-miterlimit',
  'stroke-dasharray',
  'stroke-dashoffset',
  'opacity',
  'color',
  'stop-color',
  'stop-opacity',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'text-anchor',
  'dominant-baseline',
  'letter-spacing',
  'word-spacing',
  'text-decoration',
  'display',
  'visibility',
  'overflow',
  'transform',
  'transform-origin',
  'paint-order',
  'vector-effect',
  'shape-rendering',
  'clip-path',
  'clip-rule',
  'mask',
  'marker-start',
  'marker-mid',
  'marker-end',
]);

const LOCAL_FRAGMENT_ID_RE = /^#[A-Za-z0-9_.:-]+$/;
const LOCAL_CSS_URL_GLOBAL_RE = /url\(\s*['"]?#[A-Za-z0-9_.:-]+['"]?\s*\)/gi;

interface RawSvgElementNode {
  kind: 'element';
  tag: string;
  namespaceURI?: string | null;
  attrs: Array<{ name: string; value: string }>;
  children: RawSvgNode[];
}

interface RawSvgTextNode {
  kind: 'text';
  text: string;
}

type RawSvgNode = RawSvgElementNode | RawSvgTextNode;

function escapeXmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXmlAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function decodeXmlEntities(input: string): string {
  return input.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|amp|lt|gt|quot|apos);/g, (full, ent: string) => {
    if (ent === 'amp') return '&';
    if (ent === 'lt') return '<';
    if (ent === 'gt') return '>';
    if (ent === 'quot') return '"';
    if (ent === 'apos') return "'";
    if (ent.startsWith('#x') || ent.startsWith('#X')) {
      const code = Number.parseInt(ent.slice(2), 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : full;
    }
    if (ent.startsWith('#')) {
      const code = Number.parseInt(ent.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : full;
    }
    return full;
  });
}

function stripControlAndSpace(input: string): string {
  return input.replace(/[\u0000-\u0020\u007f]+/g, '').toLowerCase();
}

function hasUnsafeCssOrUriTokens(value: string): boolean {
  if (value.includes('\\')) return true;
  const compact = stripControlAndSpace(value);
  if (
    compact.includes('javascript:') ||
    compact.includes('vbscript:') ||
    compact.includes('data:') ||
    compact.includes('expression(') ||
    compact.includes('@import') ||
    compact.includes('-moz-binding') ||
    compact.includes('behavior:')
  ) {
    return true;
  }
  if (compact.includes('url(')) {
    const strippedSafeLocalUrls = value.replace(LOCAL_CSS_URL_GLOBAL_RE, '');
    if (stripControlAndSpace(strippedSafeLocalUrls).includes('url(')) {
      return true;
    }
  }
  return false;
}

function sanitizeInlineStyle(rawStyle: string): string {
  // Reject unclosed CSS comments to block comment-splitting obfuscation
  const withoutClosedComments = rawStyle.replace(/\/\*[\s\S]*?\*\//g, '');
  if (withoutClosedComments.includes('/*') || withoutClosedComments.includes('*/')) {
    return '';
  }

  const kept: string[] = [];
  const declarations = withoutClosedComments.split(';');
  for (const rawDecl of declarations) {
    const trimmedDecl = rawDecl.trim();
    if (!trimmedDecl) continue;
    if (trimmedDecl.includes('@') || trimmedDecl.includes('\\')) continue;

    const colonIdx = trimmedDecl.indexOf(':');
    if (colonIdx <= 0) continue;

    const prop = trimmedDecl.slice(0, colonIdx).trim().toLowerCase();
    const val = trimmedDecl.slice(colonIdx + 1).trim();
    if (!val || !SAFE_SVG_STYLE_PROPS.has(prop)) continue;
    if (val.includes('<') || val.includes('>')) continue;
    if (hasUnsafeCssOrUriTokens(val)) continue;

    kept.push(`${prop}: ${val}`);
  }
  return kept.join('; ');
}

function sanitizeSvgAttribute(
  rawName: string,
  rawValue: string
): { name: string; value: string } | null {
  const lowerName = rawName.trim().toLowerCase();
  if (!lowerName || lowerName.startsWith('on')) return null;

  const canonicalName = CANONICAL_SVG_ATTRS[lowerName];
  if (!canonicalName) return null;

  const trimmedVal = rawValue.trim();

  if (canonicalName === 'xmlns') {
    return trimmedVal === 'http://www.w3.org/2000/svg'
      ? { name: canonicalName, value: trimmedVal }
      : null;
  }
  if (canonicalName === 'xmlns:xlink') {
    return trimmedVal === 'http://www.w3.org/1999/xlink'
      ? { name: canonicalName, value: trimmedVal }
      : null;
  }
  if (canonicalName === 'href' || canonicalName === 'xlink:href') {
    return LOCAL_FRAGMENT_ID_RE.test(trimmedVal)
      ? { name: canonicalName, value: trimmedVal }
      : null;
  }
  if (canonicalName === 'style') {
    const safeStyle = sanitizeInlineStyle(rawValue);
    return safeStyle ? { name: 'style', value: safeStyle } : null;
  }

  if (hasUnsafeCssOrUriTokens(rawValue)) {
    return null;
  }

  return { name: canonicalName, value: rawValue };
}

function serializeSanitizedNode(node: RawSvgNode, isRoot = false): string {
  if (node.kind === 'text') {
    return escapeXmlText(node.text);
  }

  // Reject foreign namespaces such as XHTML inside SVG
  if (
    node.namespaceURI &&
    node.namespaceURI !== 'http://www.w3.org/2000/svg'
  ) {
    return '';
  }

  let lookupTag = node.tag.trim();
  if (lookupTag.includes(':')) {
    const [prefix, local] = lookupTag.split(':', 2);
    if (prefix.toLowerCase() !== 'svg' || !local) return '';
    lookupTag = local;
  }

  const canonicalTag = CANONICAL_SVG_TAGS[lookupTag.toLowerCase()];
  if (!canonicalTag) {
    // Drop disallowed elements (<script>, <foreignObject>, <iframe>, <style>, etc.) and entire subtree
    return '';
  }
  if (isRoot && canonicalTag !== 'svg') {
    return '';
  }

  const seenAttrs = new Set<string>();
  const attrParts: string[] = [];
  for (const attr of node.attrs) {
    const safe = sanitizeSvgAttribute(attr.name, attr.value);
    if (!safe || seenAttrs.has(safe.name)) continue;
    seenAttrs.add(safe.name);
    attrParts.push(` ${safe.name}="${escapeXmlAttr(safe.value)}"`);
  }

  // Drop <use> nodes that lack a valid local #fragment reference after URI sanitization
  if (canonicalTag === 'use' && !seenAttrs.has('href') && !seenAttrs.has('xlink:href')) {
    return '';
  }

  const childrenOut = node.children
    .map((child) => serializeSanitizedNode(child, false))
    .join('');

  const attrStr = attrParts.join('');
  if (canonicalTag !== 'svg' && childrenOut === '') {
    return `<${canonicalTag}${attrStr}/>`;
  }
  return `<${canonicalTag}${attrStr}>${childrenOut}</${canonicalTag}>`;
}

function prepareRawSvgInput(rawSvg: string): string | null {
  if (typeof rawSvg !== 'string') return null;
  let cleaned = rawSvg.trim();
  if (!cleaned) return null;

  // Reject XML entity definitions to prevent XXE / Billion Laughs expansion
  if (/<!ENTITY\b/i.test(cleaned)) return null;

  // Strip optional leading XML prolog / DOCTYPE declaration
  cleaned = cleaned.replace(/^<\?xml[\s\S]*?\?>\s*/i, '');
  cleaned = cleaned.replace(/^<!DOCTYPE[^>]*>\s*/i, '');
  return cleaned.trim() || null;
}

function domElementToRawNode(el: Element): RawSvgElementNode {
  const attrs: Array<{ name: string; value: string }> = [];
  for (let i = 0; i < el.attributes.length; i++) {
    const a = el.attributes[i];
    if (a) {
      attrs.push({ name: a.name, value: a.value });
    }
  }

  const children: RawSvgNode[] = [];
  for (let i = 0; i < el.childNodes.length; i++) {
    const child = el.childNodes[i];
    if (!child) continue;
    if (child.nodeType === 1) {
      children.push(domElementToRawNode(child as Element));
    } else if (child.nodeType === 3 || child.nodeType === 4) {
      children.push({ kind: 'text', text: child.nodeValue || '' });
    }
  }

  return {
    kind: 'element',
    tag: el.localName || el.tagName,
    namespaceURI: el.namespaceURI,
    attrs,
    children,
  };
}

function isXmlWhitespace(ch: string): boolean {
  return ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r';
}

function isValidXmlNameChar(ch: string, isStart: boolean): boolean {
  const code = ch.charCodeAt(0);
  const isAlpha = (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
  if (isStart) {
    return isAlpha || ch === '_' || ch === ':';
  }
  const isDigit = code >= 48 && code <= 57;
  return isAlpha || isDigit || ch === '_' || ch === ':' || ch === '-' || ch === '.';
}

/**
 * Pure-JS deterministic XML tokenizer + whitelist AST sanitizer used automatically
 * in Node environments where `DOMParser` is unavailable (e.g. `upsertCorpusPack` in Node tests).
 */
export function sanitizeSvgMarkupFallback(rawSvg: string): string {
  const input = prepareRawSvgInput(rawSvg);
  if (!input) return '';

  const len = input.length;
  let idx = 0;
  let root: RawSvgElementNode | null = null;
  let rootClosed = false;
  const stack: RawSvgElementNode[] = [];

  while (idx < len) {
    const lt = input.indexOf('<', idx);
    if (lt === -1) {
      const trailing = input.slice(idx);
      if (stack.length > 0) {
        stack[stack.length - 1].children.push({
          kind: 'text',
          text: decodeXmlEntities(trailing),
        });
      } else if (trailing.trim() !== '') {
        return '';
      }
      break;
    }

    if (lt > idx) {
      const textChunk = input.slice(idx, lt);
      if (stack.length > 0) {
        stack[stack.length - 1].children.push({
          kind: 'text',
          text: decodeXmlEntities(textChunk),
        });
      } else if (textChunk.trim() !== '') {
        return '';
      }
    }

    // Comment <!-- ... -->
    if (input.startsWith('<!--', lt)) {
      const endComment = input.indexOf('-->', lt + 4);
      if (endComment === -1) return '';
      idx = endComment + 3;
      continue;
    }

    // CDATA <![CDATA[ ... ]]>
    if (input.startsWith('<![CDATA[', lt)) {
      if (stack.length === 0) return '';
      const endCdata = input.indexOf(']]>', lt + 9);
      if (endCdata === -1) return '';
      stack[stack.length - 1].children.push({
        kind: 'text',
        text: input.slice(lt + 9, endCdata),
      });
      idx = endCdata + 3;
      continue;
    }

    // Processing instruction <? ... ?>
    if (input.startsWith('<?', lt)) {
      const endPi = input.indexOf('?>', lt + 2);
      if (endPi === -1) return '';
      idx = endPi + 2;
      continue;
    }

    // Other <! ... > declarations inside body are rejected
    if (input.startsWith('<!', lt)) {
      return '';
    }

    // Closing tag </tag>
    if (input.startsWith('</', lt)) {
      let p = lt + 2;
      const nameStart = p;
      while (p < len && !isXmlWhitespace(input[p]) && input[p] !== '>' && input[p] !== '/') {
        if (!isValidXmlNameChar(input[p], p === nameStart)) return '';
        p++;
      }
      const closeName = input.slice(nameStart, p);
      if (!closeName) return '';
      while (p < len && isXmlWhitespace(input[p])) p++;
      if (p >= len || input[p] !== '>') return '';

      const top = stack.pop();
      if (!top || top.tag !== closeName) return '';
      if (stack.length === 0) {
        rootClosed = true;
      }
      idx = p + 1;
      continue;
    }

    // Opening tag <tag ...> or <tag .../>
    if (rootClosed) return '';

    let p = lt + 1;
    const nameStart = p;
    while (p < len && !isXmlWhitespace(input[p]) && input[p] !== '>' && input[p] !== '/') {
      if (!isValidXmlNameChar(input[p], p === nameStart)) return '';
      p++;
    }
    const tagName = input.slice(nameStart, p);
    if (!tagName) return '';

    const attrs: Array<{ name: string; value: string }> = [];
    let selfClosing = false;

    while (p < len) {
      while (p < len && isXmlWhitespace(input[p])) p++;
      if (p >= len) return '';

      if (input[p] === '>') {
        p++;
        break;
      }
      if (input[p] === '/' && p + 1 < len && input[p + 1] === '>') {
        selfClosing = true;
        p += 2;
        break;
      }

      const attrStart = p;
      while (
        p < len &&
        !isXmlWhitespace(input[p]) &&
        input[p] !== '=' &&
        input[p] !== '>' &&
        input[p] !== '/'
      ) {
        if (!isValidXmlNameChar(input[p], p === attrStart)) return '';
        p++;
      }
      const attrName = input.slice(attrStart, p);
      if (!attrName) return '';

      while (p < len && isXmlWhitespace(input[p])) p++;
      if (p >= len || input[p] !== '=') return '';
      p++; // skip '='
      while (p < len && isXmlWhitespace(input[p])) p++;
      if (p >= len) return '';

      const quote = input[p];
      if (quote !== '"' && quote !== "'") return '';
      p++;
      const valStart = p;
      const valEnd = input.indexOf(quote, valStart);
      if (valEnd === -1) return '';
      const rawVal = input.slice(valStart, valEnd);
      if (rawVal.includes('<')) return '';
      attrs.push({ name: attrName, value: decodeXmlEntities(rawVal) });
      p = valEnd + 1;
    }

    const node: RawSvgElementNode = {
      kind: 'element',
      tag: tagName,
      attrs,
      children: [],
    };

    if (!root) {
      root = node;
      if (selfClosing) {
        rootClosed = true;
      } else {
        stack.push(node);
      }
    } else {
      if (stack.length === 0) return '';
      stack[stack.length - 1].children.push(node);
      if (!selfClosing) {
        stack.push(node);
      }
    }

    idx = p;
  }

  if (!root || stack.length !== 0 || !rootClosed) {
    return '';
  }

  return serializeSanitizedNode(root, true);
}

/**
 * Sanitizes untrusted SVG markup against a strict geometric/text/gradient whitelist.
 * Returns `''` on malformed XML or non-`<svg>` root elements.
 */
export function sanitizeSvgMarkup(rawSvg: string): string {
  if (typeof DOMParser === 'undefined') {
    return sanitizeSvgMarkupFallback(rawSvg);
  }

  const input = prepareRawSvgInput(rawSvg);
  if (!input) return '';

  try {
    // Allow inline HTML5-style SVGs that use `xlink:href` without declaring `xmlns:xlink`
    const xmlReadyInput =
      input.includes('xlink:') && !/xmlns:xlink\s*=/i.test(input)
        ? input.replace(/^<svg(\s|>)/i, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"$1')
        : input;

    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlReadyInput, 'image/svg+xml');
    if (!doc || !doc.documentElement) return '';
    if (
      doc.getElementsByTagName('parsererror').length > 0 ||
      (typeof doc.querySelector === 'function' && doc.querySelector('parsererror'))
    ) {
      return '';
    }

    const rootEl = doc.documentElement;
    const rootName = (rootEl.localName || rootEl.tagName || '').toLowerCase();
    if (rootName !== 'svg') return '';

    return serializeSanitizedNode(domElementToRawNode(rootEl), true);
  } catch {
    return '';
  }
}
