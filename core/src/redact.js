'use strict';

const PATTERNS = [
  /gh[pousr]_[A-Za-z0-9]{36,}/g,
  /glpat-[A-Za-z0-9._-]{20,}/g,
  /github_pat_[A-Za-z0-9_]{22,}/g,
  /sk-(?:proj-|ant-)?[A-Za-z0-9_-]{20,}/g,
  /xox[abprs]-[A-Za-z0-9-]{10,}/g,
  /AKIA[0-9A-Z]{16}/g,
  /\bASIA[0-9A-Z]{16}\b/g,
  /\b(acw|cfk|rfk)_[A-Za-z0-9]{16,}/g,
];
// A pasted PAT may wrap inside its prefix or body. Only consume breaks within a matching PAT.
const wrap = String.raw`(?:\r?\n[ \t]*)?`;
const WRAPPED_GITLAB = new RegExp('glpat-'.split('').join(wrap) + '(?:' + wrap + '[A-Za-z0-9._-]){20,}', 'g');
// Log windows: cross a break only to complete the 20-character body, never into the lines after a complete token.
const SPLIT_GITLAB = new RegExp('glpat-'.split('').join(wrap) + '(?:' + wrap + '[A-Za-z0-9._-]){20}[A-Za-z0-9._-]*', 'g');
const LINEAR_PREFIX = new RegExp('lin_api_'.split('').join(wrap), 'g');
// Linear keys have 40 body characters. Keep longer same-line runs private too.
const LINEAR_BODY = new RegExp('(?:' + wrap + '[A-Za-z0-9]){20,40}[A-Za-z0-9]*', 'y');
const LINE_BREAK = /\r?\n[ \t]*/y;
const KEY_VALUE = /(authorization|x-api-key|api[_-]?key|token|password)(\s*[:=]\s*)("[^"]+"|'[^']+'|\S+)/gi;
const PWD_QUERIES = [
  /([?&]pwd=)[^&#\s"<>]+/gi, // the Zoom web client can leave apostrophes literal
  /((?:%3f|%26)pwd%3d)(?:(?!%26)[^&#\s"<>])+/gi, // an invite nested in an encoded redirect parameter
];
const KEY_VALUE_WINDOW = /(authorization|x-api-key|api[_-]?key|token|password)([ \t]*(?:\r?\n[ \t]*)?[:=][ \t]*|[ \t]*[:=][ \t]*(?:\r?\n[ \t]*)?)(?=\S)/gi;
const BEARER = /bearer\s+([A-Za-z0-9._~+\/=-]{16,})/gi;
const BEARER_WINDOW = /bearer(?:[ \t]+|[ \t]*\r?\n[ \t]*)[A-Za-z0-9._~+\/=-]{16,}/gi;
const AWS_WINDOW = /\b(?:AKIA|ASIA)(?:[0-9A-Z][ \t]*(?:\r?\n[ \t]*)?){15}[0-9A-Z]\b/g;
const HEX_WINDOW = /\b[A-Fa-f0-9]{40,}\b/g;
const BASE64_WINDOW = /(?<![A-Za-z0-9+/])[A-Za-z0-9+/]{40,}={0,2}(?![A-Za-z0-9+/=])/g;
const CHAIN_HEAD = /^[A-Za-z0-9_.~+/=-]+/;
const WRAP_MIN = 40;
// The token rules for the joined window. Each `re` keeps its leading anchor, so a search never restarts inside a run
// (linear); `join` is the same rule unanchored, tried only at each join, for a token glued to the word in front of it.
// `inside` is the rule's class for the trailing edge, checked in code: a join counts as an edge, and a match glued
// behind is cut back to the last join inside it if `min` allows, else the search retries one character later.
const JOINED_RULES = [
  ...PATTERNS.filter((pattern) => !pattern.source.startsWith('\\b')).map((re) => ({ re })),
  { re: /\b(?:acw|cfk|rfk)_[A-Za-z0-9]{16,}/g, join: /(?:acw|cfk|rfk)_[A-Za-z0-9]{16,}/y },
  { re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}/g, join: /(?:AKIA|ASIA)[0-9A-Z]{16}/y, inside: word },
  { re: /\b[A-Fa-f0-9]{40,}/g, join: /[A-Fa-f0-9]{40,}/y, inside: word, min: 40 },
  { genericBase64: true, re: /(?<![A-Za-z0-9+/])[A-Za-z0-9+/]{40,}={0,2}/g, join: /[A-Za-z0-9+/]{40,}={0,2}/y, inside: base64, min: 40 },
];
function base64(code) { return (code >= 48 && code <= 57) || (code >= 65 && code <= 90) || (code >= 97 && code <= 122) || code === 43 || code === 47 || code === 61; }
const tokenChar = (code) => base64(code) || code === 45 || code === 46 || code === 95 || code === 126; // BEARER's [A-Za-z0-9._~+/=-]
function word(code) { return (code >= 48 && code <= 57) || (code >= 65 && code <= 90) || (code >= 97 && code <= 122) || code === 95; }

// every occurrence of `pattern` in `text`, overlapping ones merged, in linear time (KMP)
function occurrences(text, pattern) {
  const fail = [0];
  for (let i = 1, k = 0; i < pattern.length; i++) {
    while (k && pattern[i] !== pattern[k]) k = fail[k - 1];
    if (pattern[i] === pattern[k]) k++;
    fail.push(k);
  }
  const spans = [];
  if (!fail[fail.length - 1]) { // no proper prefix is also a suffix: matches cannot overlap, so the native search is exact
    for (let at = text.indexOf(pattern); at >= 0; at = text.indexOf(pattern, at + pattern.length)) spans.push([at, at + pattern.length]);
    return spans;
  }
  for (let i = 0, k = 0; i < text.length; i++) {
    while (k && text[i] !== pattern[k]) k = fail[k - 1];
    if (text[i] === pattern[k]) k++;
    if (k === pattern.length) {
      const start = i + 1 - k;
      const last = spans[spans.length - 1];
      if (last && start <= last[1]) last[1] = i + 1; else spans.push([start, i + 1]);
      k = fail[k - 1];
    }
  }
  return spans;
}
// One bounded label for both views: past PEM_LABEL_MAX a candidate is no marker in the window or in the eviction carry,
// so the two cannot disagree and the carried partial marker stays bounded. Real PEM labels are under 30 characters.
const PEM_LABEL_MAX = 64;
const PEM_LABEL = String.raw`[A-Z0-9\s]{0,${PEM_LABEL_MAX}}`;
const PEM_MARKER = new RegExp(String.raw`-----(BEGIN|END)(?=${PEM_LABEL}-----)\s*([A-Z0-9][A-Z0-9\s]*)-----`, 'g');
// Only an unfinished marker at the end of the evicted text can continue in the retained window.
const PEM_SUFFIX = new RegExp(String.raw`-{1,5}$|-----(?:B|BE|BEG|BEGI|E|EN)$|-----(?:BEGIN|END)${PEM_LABEL}-{0,4}$`);
const INDENTED_BREAK = /\r?\n[^\S\r\n]*/g;

// exact (#128): the carry is already joined, so a \r at its end is no line ending, as in the whole window.
function pemScan(text, openLabel, partialMarker, exact) {
  const breaks = [];
  let removed = 0;
  const prefix = partialMarker ? partialMarker + '\n' : '';
  const held = exact ? partialMarker.length : 0;
  const joined = prefix.slice(0, held) + (prefix + text).slice(held).replace(INDENTED_BREAK, (gap, offset) => {
    const at = held + offset - removed;
    removed += gap.length;
    breaks.push({ at, removed });
    return '';
  });
  // Marker offsets are visited in order, so mapping back is linear.
  let next = 0;
  let shift = 0;
  function originalOffset(at) {
    while (next < breaks.length && breaks[next].at <= at) shift = breaks[next++].removed;
    return Math.max(0, at + shift - prefix.length);
  }

  const spans = [];
  let start = openLabel === null ? -1 : 0;
  let consumed = 0;
  for (const match of joined.matchAll(PEM_MARKER)) {
    consumed = match.index + match[0].length;
    const markerStart = originalOffset(match.index);
    const markerEnd = originalOffset(match.index + match[0].length - 1) + 1;
    if (match[1] === 'BEGIN') {
      if (start < 0) {
        start = markerStart;
        openLabel = match[2];
      }
    } else if (start < 0) {
      spans.push([0, markerEnd]);
    } else if (match[2].replace(/\s/g, '') === openLabel.replace(/\s/g, '')) {
      spans.push([start, markerEnd]);
      start = -1;
      openLabel = null;
    }
  }
  // the last line of a CRLF log keeps its \r: no \n follows it. exact drops only that boundary \r.
  const tail = exact && !text.endsWith('\r') ? joined.slice(consumed) : joined.slice(consumed).replace(/\r$/, '');
  if (start >= 0) spans.push([start, text.length]);
  return { spans, openLabel, partialMarker: PEM_SUFFIX.exec(tail)?.[0] ?? '' };
}

// #128: the evicted view masks the union of two carries, so it never masks less than the eager carry did alone:
// the eager one (openLabel, partialMarker) and the exact one (`exact`, which starts from the eager state).
function pemSpans(text, openLabel = null, partialMarker = '', carryPartial = false, exact) {
  const eager = pemScan(text, openLabel, partialMarker, false);
  if (!carryPartial && !exact) return { spans: eager.spans, openLabel: eager.openLabel };
  const fixed = pemScan(text, exact ? exact.openLabel : openLabel, exact ? exact.partialMarker : partialMarker, true);
  return { ...eager, spans: [...eager.spans, ...fixed.spans], exact: { openLabel: fixed.openLabel, partialMarker: fixed.partialMarker } };
}

const LEGACY_BEGIN = /-----BEGIN [A-Z ]*PRIVATE KEY-----/g;
const LEGACY_END = /-----END [A-Z ]*PRIVATE KEY-----/g;

// main's /BEGIN…PRIVATE KEY-----[\s\S]*?-----END…PRIVATE KEY-----/g, without rescanning to the end per BEGIN
function* legacyPemSpans(text) {
  let begin;
  LEGACY_BEGIN.lastIndex = 0;
  while ((begin = LEGACY_BEGIN.exec(text)) !== null) {
    LEGACY_END.lastIndex = begin.index + begin[0].length;
    const end = LEGACY_END.exec(text);
    if (!end) break; // no END after this BEGIN means none after a later one either
    LEGACY_BEGIN.lastIndex = end.index + end[0].length;
    yield [begin.index, LEGACY_BEGIN.lastIndex];
  }
}

// main's /\b[\w-]+\.[\w-]+\.[\w-]+\b/ (kept when 40+), as consecutive dot-separated triples of one run; only runs with a dot are visited.
// `every` tries every triple, not only main's left-to-right ones: a joined window can glue an unrelated `x.` before a token.
const runChar = (code) => (code >= 48 && code <= 57) || (code >= 65 && code <= 90) || (code >= 97 && code <= 122) || code === 95 || code === 45 || code === 46;
function jwtSpans(text, every = false) {
  const spans = [];
  let dot = text.indexOf('.');
  while (dot >= 0) {
    let start = dot;
    while (start > 0 && runChar(text.charCodeAt(start - 1))) start--;
    let end = dot;
    while (end < text.length && runChar(text.charCodeAt(end))) end++;
    const parts = text.slice(start, end).split('.');
    const at = [start];
    for (let i = 1; i < parts.length; i++) at.push(at[i - 1] + parts[i - 1].length + 1);
    for (let i = 0; i + 2 < parts.length;) {
      // \b: the match starts at the first word character of the first part and ends after the last one of the third
      let lead = 0;
      while (lead < parts[i].length && parts[i].charCodeAt(lead) === 45) lead++;
      let trail = 0;
      while (trail < parts[i + 2].length && parts[i + 2].charCodeAt(parts[i + 2].length - 1 - trail) === 45) trail++;
      if (parts[i].length > lead && parts[i + 1] && parts[i + 2].length > trail) {
        const from = at[i] + lead;
        const to = at[i + 2] + parts[i + 2].length - trail;
        if (to - from >= 40) spans.push([from, to]);
        i += every ? 1 : 3;
      } else {
        i++;
      }
    }
    dot = text.indexOf('.', end);
  }
  return spans;
}

// KEY_VALUE_WINDOW matches as { match, value } ranges; a quoted value must close before `limit(start)` (its line's end, or a join point)
const space = (code) => code === 32 || (code >= 9 && code <= 13) || (code > 127 && /\s/.test(String.fromCharCode(code))); // as the regex's \s
const KEY_VALUE_AT = new RegExp(KEY_VALUE_WINDOW.source, 'iy');
// the value of a KEY_VALUE_WINDOW match; a quoted value must close before `limit(start)` (its line's end, or a join)
function keyValueMatch(text, match, limit) {
  const start = match.index + match[1].length + match[2].length;
  if (start >= text.length || space(text.charCodeAt(start))) return null;
  let end = start;
  if (text[start] === '"' || text[start] === "'") {
    const close = text.indexOf(text[start], start + 1);
    if (close > start + 1 && close < limit(start)) end = close + 1;
  }
  if (end === start) while (end < text.length && !space(text.charCodeAt(end))) end++;
  return { match: [match.index, end], value: [start, end] };
}
function* pwdSpans(text) {
  for (const pattern of PWD_QUERIES) {
    for (const { 0: query, 1: prefix, index } of text.matchAll(pattern)) {
      yield { match: [index, index + query.length], value: [index + prefix.length, index + query.length] };
    }
  }
}

function keyValueSpans(text, limit) {
  const found = [];
  KEY_VALUE_WINDOW.lastIndex = 0;
  let match;
  while ((match = KEY_VALUE_WINDOW.exec(text)) !== null) {
    const one = keyValueMatch(text, match, limit);
    if (!one) continue;
    found.push(one);
    KEY_VALUE_WINDOW.lastIndex = one.match[1];
  }
  for (const one of pwdSpans(text)) found.push(one);
  return found;
}

function mergeSpans(spans) {
  spans.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [start, end] of spans) {
    const last = merged[merged.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }
  return merged;
}
// the KEY_VALUE_WINDOW match starting exactly at `at`, or null
function keyValueAt(text, at, limit) {
  KEY_VALUE_AT.lastIndex = at;
  const match = KEY_VALUE_AT.exec(text);
  return match ? keyValueMatch(text, match, limit) : null;
}

const MIN_SECRET_LENGTH = 8;

function makeRedactor(secrets) {
  if (secrets.some((secret) => secret.length < MIN_SECRET_LENGTH)) throw new Error('secret-too-short');
  const values = [...secrets].sort((a, b) => b.length - a.length);

  const collapseWhitespace = text => text.replace(/[\s\u0085]+/gu, ' ');
  const phrases = values.map(collapseWhitespace);
  const compactSecrets = phrases.map(phrase => phrase.replaceAll(' ', '')).filter(secret => secret.length >= MIN_SECRET_LENGTH);

  function containsNormalisedSecret(text) {
    const spaced = collapseWhitespace(text);
    const compact = spaced.replaceAll(' ', '');
    return phrases.some(phrase => spaced.includes(phrase)) ||
      compactSecrets.some(secret => compact.includes(secret));
  }

  const linearKeys = values.filter(key => key.startsWith('lin_api_'));
  function* linearSpans(input) {
    // Scan prefixes independently: a candidate's body may overlap the next prefix.
    for (const prefix of input.matchAll(LINEAR_PREFIX)) {
      const body = prefix.index + prefix[0].length;
      let end = body;
      for (const key of linearKeys) {
        let at = body, i = 8;
        for (; i < key.length; i++) {
          LINE_BREAK.lastIndex = at;
          if (LINE_BREAK.test(input)) at = LINE_BREAK.lastIndex;
          if (input[at] !== key[i]) break;
          at++;
        }
        if (i === key.length) { end = at; break; }
      }
      if (end === body) {
        LINEAR_BODY.lastIndex = body;
        if (!LINEAR_BODY.test(input)) continue;
        end = LINEAR_BODY.lastIndex;
      }
      yield [prefix.index, end];
    }
  }

  function maskSpans(text, spans) {
    let result = '', cursor = 0;
    for (const [start, end] of mergeSpans(spans)) {
      result += text.slice(cursor, start) + '[redacted]';
      cursor = end;
    }
    return result + text.slice(cursor);
  }

  function redactString(input, withLinear = true) {
    // main's chain, unchanged: its order matters (a later scan sees an earlier replacement).
    let result = input;
    const spans = Array.from(pwdSpans(input), ({ value }) => value);
    if (input.includes('\n')) {
      for (const match of input.matchAll(WRAPPED_GITLAB)) spans.push([match.index, match.index + match[0].length]);
    }
    for (const match of input.matchAll(/(?:acw|cfk|rfk)_[A-Za-z0-9]{16,}/g)) {
      spans.push([match.index, match.index + match[0].length]);
    }
    if (spans.length) {
      // Match all against the original string so an overlap cannot hide part of either credential.
      for (const secret of values) for (const span of occurrences(input, secret)) spans.push(span);
      result = maskSpans(input, spans);
    } else {
      for (const secret of values) result = result.split(secret).join('[redacted]');
    }
    for (const pattern of PATTERNS) result = result.replace(pattern, '[redacted]');
    for (const [start, end] of [...legacyPemSpans(result)].reverse()) result = result.slice(0, start) + '[redacted]' + result.slice(end); // one per match, as on main
    // bearer first: otherwise "authorization: Bearer <tok>" redacts only the word "Bearer" (plan D7)
    result = result.replace(BEARER, '[redacted]');
    result = result.replace(KEY_VALUE, (_, key, separator) => `${key}${separator}[redacted]`);
    // #2: then Linear keys left in that output, wrapped or not, and any dotted token one touches.
    // Applied to main's output, this only ever adds masks.
    const linear = withLinear ? mergeSpans([...linearSpans(result)]) : [];
    if (!linear.length) return result;
    const extra = linear.map(span => [...span]);
    let k = 0;
    for (const span of jwtSpans(result, true)) { // both in start order: one pass
      while (k < linear.length && linear[k][1] <= span[0]) k++;
      if (k < linear.length && linear[k][0] < span[1]) extra.push(span);
    }
    return maskSpans(result, extra);
  }

  // withLinear false: main's chain only, for callers whose own scan finds Linear keys (logSafeWindow).
  function redact(value, withLinear) {
    const again = item => redact(item, withLinear);
    if (typeof value === 'string') return redactString(value, withLinear);
    if (Array.isArray(value)) return value.map(again);
    if (value instanceof Error) {
      return {
        ...Object.fromEntries(Object.entries(value).map(([key, item]) => [key, again(item)])),
        name: again(value.name),
        message: again(value.message),
        stack: again(value.stack),
        ...(value.cause === undefined ? {} : { cause: again(value.cause) }),
      };
    }
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, again(item)]));
    }
    return value;
  }
  const toModel = value => redact(value, true);


  function logSafeWindow(value, options = {}) {
    const items = Array.isArray(value) ? value : null;
    if (items) {
      if (!items.length || !items.every((item) => typeof item === 'string')) return items.map((item) => logSafeWindow(item));
      value = items.join('\n');
    }
    if (value instanceof Error) return logSafeWindow(redact(value, false));
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, logSafeWindow(item)]));
    if (typeof value !== 'string') return value;
    const lines = value.split('\n');
    const offsets = [];
    for (let at = 0, i = 0; i < lines.length; i++) {
      offsets.push(at);
      at += lines[i].length + 1;
    }
    const lineEnds = new Set(lines.map((line, i) => offsets[i] + line.length - (line.endsWith('\r') ? 1 : 0)));
    const pem = pemSpans(value, options.pemOpen ?? null, options.partialMarker, false, options.pemExact).spans;
    const linear = mergeSpans([...linearSpans(value)]);
    const spans = [...pem, ...linear];
    const add = (start, end) => spans.push([start, end]);
    for (const secret of values) for (const span of occurrences(value, secret)) add(...span);
    for (const pattern of [...PATTERNS, SPLIT_GITLAB, BEARER_WINDOW, HEX_WINDOW, BASE64_WINDOW]) {
      if (options.namedOnly && pattern === BASE64_WINDOW) continue;
      for (const match of value.matchAll(pattern)) add(match.index, match.index + match[0].length);
    }
    AWS_WINDOW.lastIndex = 0;
    for (let match; (match = AWS_WINDOW.exec(value)) !== null;) {
      // at most one break in an AWS key; a rejected candidate retries one character on, where a valid key may start
      if (match[0].split('\n').length > 2) { AWS_WINDOW.lastIndex = match.index + 1; continue; }
      add(match.index, match.index + match[0].length);
    }
    const lineEnd = (at) => { // offset of the break ending the line that holds `at`
      let low = 0;
      let high = lines.length - 1;
      while (low < high) { const mid = (low + high + 1) >> 1; if (offsets[mid] <= at) low = mid; else high = mid - 1; }
      return offsets[low] + lines[low].length;
    };
    for (const found of keyValueSpans(value, lineEnd)) add(...found.value);
    for (const span of jwtSpans(value)) add(...span);
    const content = (i) => lines[i].replace(/\r$/, '');
    const indentOf = (text) => /^[ \t]*/.exec(text)[0].length;
    // Dictated credentials can wrap at any column. Keep join points so a break can separate Bearer from its token.
    const joins = (i) => i + 1 < lines.length &&
      (options.namedOnly || (content(i).length >= WRAP_MIN && content(i + 1).trim() !== ''));

    // every rule also runs on the window with each join closed (other breaks kept as \n), so a match can span any number of joined lines
    let joined = '';
    const segments = []; // [start in joined, start in value, length]
    const joinPoints = []; // offsets in joined where a break was closed
    for (let i = 0; i < lines.length; i++) {
      const text = content(i);
      const from = i > 0 && joins(i - 1) ? indentOf(text) : 0;
      if (i > 0 && joins(i - 1)) joinPoints.push(joined.length);
      segments.push([joined.length, offsets[i] + from, text.length - from]);
      joined += text.slice(from);
      if (!joins(i) && i + 1 < lines.length) joined += '\n';
    }
    const after = (list, at) => { // first entry of a sorted list greater than `at`, or Infinity
      let low = 0;
      let high = list.length;
      while (low < high) { const mid = (low + high) >> 1; if (list[mid] > at) high = mid; else low = mid + 1; }
      return low < list.length ? list[low] : Infinity;
    };
    const crosses = (start, end) => after(joinPoints, start) < end;
    const addJoined = (start, end) => {
      let low = 0;
      let high = segments.length - 1;
      while (low < high) { // last segment starting at or before `start`
        const mid = (low + high + 1) >> 1;
        if (segments[mid][0] <= start) low = mid; else high = mid - 1;
      }
      for (let k = low; k < segments.length && segments[k][0] < end; k++) {
        const [at, from, length] = segments[k];
        const a = Math.max(start, at);
        const b = Math.min(end, at + length);
        if (a < b) add(from + a - at, from + b - at);
      }
    };
    if (joinPoints.length) {
      for (const secret of values) for (const span of occurrences(joined, secret)) addJoined(...span);
      const joinAt = new Set(joinPoints);
      const before = (at) => { // last join point before `at`, or -1
        let low = 0;
        let high = joinPoints.length;
        while (low < high) { const mid = (low + high) >> 1; if (joinPoints[mid] < at) low = mid + 1; else high = mid; }
        return low ? joinPoints[low - 1] : -1;
      };
      const trailOk = (rule, end) => !rule.inside || end >= joined.length || joinAt.has(end) || !rule.inside(joined.charCodeAt(end));
      const take = (rule, start, end) => { // the match, its end cut back to a join when glued behind, or null
        if (trailOk(rule, end)) return end;
        const point = before(end);
        return rule.min && point > start && point - start >= rule.min ? point : null;
      };
      for (const rule of JOINED_RULES) {
        if (options.namedOnly && rule.genericBase64) continue;
        const view = joined; // as on main: a Linear key never shortens a joined scan
        rule.re.lastIndex = 0;
        const matched = []; // this rule's matches, in order: a join inside one needs no second try
        let found;
        while ((found = rule.re.exec(view)) !== null) {
          const end = take(rule, found.index, found.index + found[0].length);
          if (end === null) { rule.re.lastIndex = found.index + 1; continue; }
          matched.push([found.index, found.index + found[0].length]);
          if (crosses(found.index, end)) addJoined(found.index, end);
        }
        if (!rule.join) continue;
        let k = 0;
        let reach = -1; // end of the last match that covers a join already tried or matched
        for (const point of joinPoints) { // a token glued to the word in front starts at the join
          while (k < matched.length && matched[k][0] <= point) reach = Math.max(reach, matched[k++][1]);
          if (point < reach) continue; // inside a match of this rule: tried already
          if (!word(joined.charCodeAt(point - 1)) && !base64(joined.charCodeAt(point - 1))) continue; // a real edge: `re` saw it
          rule.join.lastIndex = point;
          const again = rule.join.exec(view);
          if (!again) continue;
          const end = take(rule, point, point + again[0].length);
          if (end === null) continue; // rejected: a later join inside it may still start a token
          reach = Math.max(reach, point + again[0].length);
          if (crosses(point, end)) addJoined(point, end);
        }
      }
      // Bearer, in code: after the keyword, spaces, at most one kept break, or a join; then 16+ token characters
      let bearerRun = -1; // end of the token run the last Bearer scanned: a later Bearer inside it is covered already
      for (const found of joined.matchAll(/bearer/gi)) {
        if (found.index < bearerRun) continue;
        const keywordEnd = found.index + 6;
        let at = keywordEnd;
        while (at < joined.length && (joined[at] === ' ' || joined[at] === '\t')) at++;
        if (joined[at] === '\n') {
          at++;
          while (at < joined.length && (joined[at] === ' ' || joined[at] === '\t')) at++;
        }
        if (at === keywordEnd && !joinAt.has(keywordEnd)) continue; // no separator: not a Bearer token
        let end = at;
        while (end < joined.length && tokenChar(joined.charCodeAt(end))) end++; // as on main: never mask less after a Bearer
        bearerRun = end;
        if (end - at >= 16 && crosses(found.index, end)) addJoined(found.index, end);
      }
      // JWT and authorization scanners join across a complete Linear key, as on main: never mask less than main.
      let from = 0;
      let nextJoin = 0;
      for (const stop of [joined.length]) {
        const firstJoin = nextJoin;
        while (nextJoin < joinPoints.length && joinPoints[nextJoin] < stop) nextJoin++;
        if (nextJoin > firstJoin) {
          const points = joinPoints.slice(firstJoin, nextJoin).map(point => point - from);
          scanValues(joined.slice(from, stop), from, points);
        }
        if (joinPoints[nextJoin] === stop) nextJoin++;
        from = stop;
      }

      function scanValues(text, offset, points) {
        const crossesJoin = ([start, end]) => after(points, start) < end;
        const addValue = ([start, end]) => addJoined(offset + start, offset + end);
        for (const span of jwtSpans(text, true)) if (crossesJoin(span)) addValue(span);
        const newlines = [];
        for (let at = text.indexOf('\n'); at >= 0; at = text.indexOf('\n', at + 1)) newlines.push(at);
        const quoteLimit = start => Math.min(after(points, start), after(newlines, start));
        const addMatch = found => {
          if (found && crossesJoin(found.match)) addValue(found.value);
        };
        for (const found of keyValueSpans(text, quoteLimit)) addMatch(found);
        // A prior value may swallow the beginning of a split authorization keyword.
        for (const point of points) {
          for (let i = Math.max(0, point - 12); i < point; i++) addMatch(keyValueAt(text, i, quoteLimit));
        }
      }
    }

    if (items && options.sticky) {
      let at = 0;
      for (let i = 0; i < items.length; i++) {
        for (const [start, end] of options.sticky[i] ?? []) add(at + start, at + end);
        at += items[i].length + 1;
      }
    }
    // span extension: a span reaching the end of a wrap-length line also covers the next line's leading token run
    const ends = new Set();
    for (const [, end] of spans.slice(pem.length)) if (lineEnds.has(end)) ends.add(end);
    for (let i = 0; i + 1 < lines.length; i++) {
      const text = content(i);
      if (text.length < WRAP_MIN || !ends.has(offsets[i] + text.length)) continue;
      const next = lines[i + 1].replace(/\r$/, '');
      const indent = indentOf(next);
      const head = CHAIN_HEAD.exec(next.slice(indent));
      if (!head) continue;
      const end = offsets[i + 1] + indent + head[0].length;
      add(offsets[i + 1] + indent, end);
      if (end === offsets[i + 1] + next.length) ends.add(end);
    }
    if (items && options.spansOut) {
      const nonPem = mergeSpans(spans.slice(pem.length));
      let at = 0;
      let index = 0;
      for (const item of items) {
        const end = at + item.length - (item.endsWith('\r') ? 1 : 0);
        const ranges = [];
        while (index < nonPem.length && nonPem[index][1] <= at) index++;
        for (let j = index; j < nonPem.length && nonPem[j][0] < end; j++) {
          const start = Math.max(at, nonPem[j][0]);
          const stop = Math.min(end, nonPem[j][1]);
          if (start < stop) ranges.push([start - at, stop - at]);
        }
        options.spansOut.push(ranges);
        at += item.length + 1;
      }
    }
    const merged = mergeSpans(spans);
    let lineStart = 0;
    let spanIndex = 0;
    const renderedLines = lines.map((line) => {
      const contentEnd = lineStart + line.length - (line.endsWith('\r') ? 1 : 0);
      const indent = /^[ \t]*/.exec(line)[0];
      let cursor = lineStart + indent.length;
      let rendered = indent;
      while (spanIndex < merged.length && merged[spanIndex][1] <= cursor) spanIndex++;
      while (spanIndex < merged.length && merged[spanIndex][0] < contentEnd) {
        const [start, end] = merged[spanIndex];
        if (start > cursor) rendered += value.slice(cursor, start);
        rendered += '[redacted]';
        cursor = Math.min(end, contentEnd);
        if (end > contentEnd) break;
        spanIndex++;
      }
      rendered += value.slice(cursor, contentEnd);
      lineStart += line.length + 1;
      return rendered + (line.endsWith('\r') ? '\r' : '');
    });
    return items ? renderedLines : renderedLines.join('\n');
  }

  return { toModel, logSafe: toModel, logSafeWindow, pemSpans, containsNormalisedSecret };
}

function containsPreviewCredential(text, redactor) {
  // Joining ordinary words can produce a Base64-shaped string.
  if (text.search(BASE64_WINDOW) !== -1) return true;
  const views = new Set([text, text.replaceAll('\n', ' '), text.replaceAll('\n', ''),
    text.replace(INDENTED_BREAK, '')]);
  for (const view of views) {
    if (redactor.containsNormalisedSecret(view) || redactor.toModel(view) !== view ||
        redactor.logSafe(view) !== view || redactor.logSafeWindow(view, { namedOnly: true }) !== view) return true;
  }
  return false;
}

// #132: a spoken request is refused, not masked: a credential split by spaces has no reliable end.
// The views above join line breaks only. Here a word that starts a token is joined with the words after it, one at a
// time, until a token rule first matches: a token ends at a word end. Ordinary words can complete a token body
// ("the sk- prefix in the ..."), so that first match needs a digit; AWS ids are capitals only. "bearer" is also an
// English word ("the bearer token in PR 42"), so the word after it needs a digit of its own.
// shortcut: a split token with no digit in its first matching words, with its prefix itself split, or an "sk-" token glued to the word before it, is not found; upgrade if captions show one.
// "sk-" and "bearer" need a word start: "task-1 is done and task-2 ..." is speech.
const SPOKEN_START = /gh[pousr]_|glpat-|github_pat_|xox[abprs]-|AKIA|ASIA|(?:acw|cfk|rfk)_|lin_api_|eyJ|(?<![A-Za-z0-9])(?:sk-|bearer\s+(?=\S*\d))/gi;
const SPOKEN_RULES = [...PATTERNS.map(pattern => new RegExp(`^(?:${pattern.source})`)),
  /^lin_api_[A-Za-z0-9]{20,}/, /^bearer[A-Za-z0-9._~+\/=-]{16,}/i, /^eyJ[\w.-]{37,}/]; // a JWT by its head: its dots may lie past the reach
// KEY_VALUE's "api key" label as captions spell it, and an invite passcode with spaces around its "pwd" or "=" from a flattened wrap
const SPOKEN_API_KEY = /\bapi\s+key\s*[:=]\s*\S|(?:[?&]|%3f|%26)\s*pwd\s*(?:=|%3d)\s*\S/i;
const SPOKEN_REACH = 64; // joined characters: more than any rule's minimum, and the bound that keeps a 64 KiB line linear
function containsSpokenCredential(text, redactor) {
  if (containsPreviewCredential(text, redactor)) return true;
  const words = new RegExp(String.raw`\S{1,${SPOKEN_REACH}}`, 'g');
  // also with the line breaks joined: a prefix or label may be wrapped and its value split by spaces
  for (const view of new Set([text, text.replace(INDENTED_BREAK, '')])) {
    if (SPOKEN_API_KEY.test(view)) return true;
    for (const { index } of view.matchAll(SPOKEN_START)) {
      words.lastIndex = index;
      let joined = '';
      for (let word; joined.length < SPOKEN_REACH && (word = words.exec(view));) {
        joined += word[0];
        const match = SPOKEN_RULES.map(rule => rule.exec(joined)).find(Boolean);
        if (!match) continue;
        if (/\d/.test(match[0]) || /^A[KS]IA/.test(joined)) return true;
        break;
      }
    }
  }
  return false;
}

module.exports = { makeRedactor, containsPreviewCredential, containsSpokenCredential };
