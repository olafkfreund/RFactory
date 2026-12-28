'use strict';

function wakePattern(greetings) {
  return new RegExp(String.raw`(?:^[\s"'“‘(]*|[.!?…]\s+)(?:(?<greet>${greetings})(?:,\s*|\s+)|(?:hey|hay|hi|hello|ok|okay)(?:[,!.]+\s*|\s+))?factor(?:y|ies)\b`, 'gi');
}
// #170: the audio model writes "Hey" as "Hay"
const WAKE = wakePattern('hey|hay|hi|hello');
const CAPTION_WAKE = wakePattern('hey|hay|hi|hello|k|kay');
// #234: the text ends with only a greeting and the name; stricter than the wake, because the bot speaks up on it
const lonePattern = (greetings) => new RegExp(String.raw`(?:^|[.!?…]\s)[\s"'“‘(]*(?:${greetings})[,!.\s]+factory[\s\p{P}]*$`, 'iu');
const LONE = lonePattern('hey|hay|hi|hello');
const CAPTION_LONE = lonePattern('hey|hay|hi|hello|k|kay');
const SEP = /^\s*(?:[,.!?:;…–—]|-+(?:\s|$))/;
// a possessive or hyphenated name ("Factory's", "factory-floor") ends the request before it but never wakes
const COMPOUND = /^(?:['’]|[-\u2010\u2011]\w)/;
// a leave command must START the utterance and end it or a clause ("leave; give a standup" leaves,
// "why did the build stop?" and "should we leave FCT-1 blocked?" are questions)
const LEAVE = /^[\s,.:;-]*(?:please\s+)?(?:leave(?: the call)?|go away|(?:by(?:e)?[\s,]+)?good[\s-]?bye|bye|stop|you can go)(?:\s+(?:please|now|thanks|thank you))*\s*(?:[.!?;]|$)/i;
// a change request must START with a change verb (optionally "please" / "can you"); "run the standup" stays a standup
const ACTION = /^[\s,.:;-]*(?:please[,\s]+)?(?:(?:can|could|would|will) you\s+(?:please\s+)?)?(?:use\s+(?:claude|codex|gemini|antigravity)\s+to\s+)?(?:create|make|add|update|change|rename|move|put|re-?prioriti[sz]e|prioriti[sz]e|run|start|build|plan|test|resume|delete|remove|archive)\b(?!\s+(?:the\s+|a\s+|my\s+)?stand[ -]?up\b)/i;
// #190: Meet's captions can drop the greeting, so in captions a bare "Factory" opening the block wakes before a command:
// a share names the board, screen or issue list in its first sentence, a change names its object ("Factory build is red" stays silent)
const BARE = /^[\s"'“‘(]*factory$/i;
const SHARED = String.raw`(?:board|screen|issues?[\s-]+list)`;
const BARE_SHARE = new RegExp(String.raw`^[^.!?…]*\b${SHARED}\b`, 'i');
const BARE_ACTION = new RegExp(ACTION.source + String.raw`\s+(?:the|a|an|my|our|card|[fs]ct|car\.ct)\b`, 'i');
// #239: captions write "SCT 172" or "car.ct 172" for "card FCT 172"
const FCT_KEY = String.raw`(?:[fs]ct|car\.ct)(?:\s*-\s*|\s+)(\d+)`;
const TEST_WATCH = new RegExp(`^tell me when the tests on ${FCT_KEY} finish[.!?…]*$`, 'i');
const MOVE = /^(?:please )?(?:(?:can|could|would|will) you (?:please )?)?(?:move|put)\b/;
const MOVE_FRAGMENT = /^(?: card)? (?:car ct|[a-z][a-z0-9]*) ?\d+(?: to)?$/;
// a share request starts with a display verb and names the board, screen or issue list (#186)
const SHARE = new RegExp(String.raw`^(?=[\s\S]*\b${SHARED}\b)[\s,.:;-]*(?:please[,\s]+)?(?:(?:can|could|would|will) you\s+(?:please\s+)?)?(?:show|display|share|bring(?:\s+up|\s+(?:the|your)\s+${SHARED}\s+up)|pull\s+up|put(?:\s+(?:the|your)\s+${SHARED})?\s+up)\b`, 'i');
// an investigation request starts with investigate / find out / look into / "open a terminal ... and ..."
const INVESTIGATE = /^[\s,.:;-]*(?:please\s+)?(?:(?:can|could|would|will) you\s+(?:please\s+)?)?(?:investigate|find out|look into|open an? terminal\b.*\band\b)/i;
const STANDUP = /\bstand[ -]?up\b/i;
const NEXT = /^[\s,.:;-]*(?:please[,\s]+)?what(?:['’]s|\s+is)\s+next(?:[,\s]+please)?\s*[?.!]*$/i;
const ASK = '^[\\s,.:;-]*(?:please[,\\s]+)?(?:(?:can|could|would|will) you\\s+(?:please\\s+)?)?';
const STAGE_WORD = '(?:plan|planning|build|coding|code|tests?|testing)';
const STOP = new RegExp(ASK + String.raw`(?:stop|cancel|abort)\s+(?:the\s+)?(${STAGE_WORD})\s+(?:on|for|of)\s+(?:card\s+)?${FCT_KEY}[.!?…]*$`, 'i');
const STOP_UNCLEAR = new RegExp(ASK + String.raw`(?:stop\b.*\b(?:${STAGE_WORD}|${FCT_KEY})\b|(?:cancel|abort)\b)`, 'is');
const STOP_OTHER_TOPIC = /share|sharing|screen|board|investigat/i;
// #217: a number written "1,024" asks again instead of naming card 1
const CARD_AND_TEXT = String.raw`\s+(?:card\s+)?${FCT_KEY}(?![.,]\d)(?:\s*[:,.;—–]+\s*|\s+-+\s+|\s+)(?=[\s\S]*[\p{L}\p{N}])([^\s:,.;—–][\s\S]*)$`;
const COMMENT = new RegExp(ASK + String.raw`(?:comment|add\s+a\s+comment)\s+(?:on|to)` + CARD_AND_TEXT, 'iu');
const COMMENT_UNCLEAR = new RegExp(ASK + String.raw`(?:comment|add\s+a\s+comment)(?=\s+(?:on|to)\b|\s*[.!?…:,]*$)`, 'i');
// #218
const PLAN_CHANGE = new RegExp(ASK + String.raw`(?:ask\s+for\s+a\s+change\s+to|change)\s+the\s+plan\s+(?:for|of|on)` + CARD_AND_TEXT, 'iu');
const PLAN_CHANGE_UNCLEAR = new RegExp(ASK + String.raw`(?:ask\s+for\s+a\s+change\b|change\s+the\s+plan(?=\s+(?:for|of|on)\b|\s*[.!?…:,]*$))`, 'i');
// a longer or corrected text of these takes the place of the earlier one
const REPLACES = new Set(['comment', 'plan-change']);
const TAKES_BACK = new Set(['comment-clarify', 'plan-change-clarify']);
const STOP_STAGE = { plan: 'plan', planning: 'plan', build: 'code', coding: 'code', code: 'code',
  test: 'test', tests: 'test', testing: 'test' };
const DISPLAY = new RegExp(ASK + String.raw`(?:show|display|share|bring\s+up|pull\s+up|put\s+up)(?=[\s\p{P}\p{S}])`, 'iu');
function cardTarget(text) {
  const verb = DISPLAY.exec(text);
  if (!verb && !SHARE.test(text)) return;
  const remainder = text.slice(verb?.[0].length ?? 0).trimStart();
  const rest = remainder.replace(/^[\s\p{P}\p{S}]+/u, '')
    .replace(/^(card\s+)?(?:sct|car\.ct)(?=[\s-]+\d)/i, '$1fct'); // #240: the misheard forms of FCT_KEY
  const exact = /^(?:card\s+)?([a-z][a-z0-9]+-\d+)[.!?…]*$/i.exec(rest);
  if (exact && exact[1].length <= 16) return exact[1].toUpperCase();
  if (/\bcard\b|\b[a-z][a-z0-9]*-(?:\d|(?=[\s.!?…]|$))|^fct\b/i.test(rest) || /^-\d/.test(remainder)) return null;
}
// a note request names what to record; a noun use ("a note-taking card", "blocker count") is not one
const NOTE = new RegExp(`${ASK}(?:(?:take|make|add)\\s+a\\s+note(?![-\\w])(?:\\s*[:,]|\\s+(?:that|to|of|about)\\b|\\s*$)|note(?![-\\w])|decision(?:\\s*[:,]|\\s+(?:is|was)\\b)|we(?:\\s+have|['’]ve)?\\s+decided\\b|action(?:\\s+item)?\\s+for\\s+\\w|blocker(?:\\s*[:,]|\\s+(?:is|on)\\b))`, 'i');
// #235: "please note an action item for Dev" is often heard as "please know of an ..." or "police know that ..."
const NOTE_MISHEARD = /^[\s,.:;-]*(?:please[,\s]+know|police[,\s]+(?:know|note))\s+(?:(?:of|that|about)\s+)?(?:(?:an?|the|this)\s+)?(?:action(?:\s+item)?\s+for\s+\w|(?:decision|blocker)(?:\s*[:,.]\s*\w|\s+(?:is|was)\b))/i;
// the headline request is the whole utterance
const NOTES = new RegExp(`${ASK}(?:what\\s+did\\s+you\\s+note(?:\\s+down)?|read\\s+(?:me\\s+)?(?:back\\s+)?the\\s+notes|what\\s+are\\s+the\\s+notes)(?:\\s+(?:please|so far))?\\s*[?.!]*$`, 'i');
const ASK_PROVIDER = /^(?:please\s+)?ask\s+(open\s*ai|claude|gemini|geminy|jemini|gem\s+in\s+i)\b[\s,:-]*(.*)$/i;
const SECOND_OPINION = /^(?:please\s+)?(?:(?:give me|get|can i get)\s+)?(?:a\s+)?second opinion\b(?:\s+(?:on|about))?[\s,:?-]*(.*)$/i;

// keep old caption labels for rollback; the bot's own speech never wakes it (#62)
const SELF_NAMES = Object.freeze(['You', 'Factory (AI)', 'RFactory Bot (AI)', 'RFactory Bot']);

function createHearing({ quietMs = 1500, clock = globalThis, onAddressed, onCardCorrection, selfNames = SELF_NAMES, notes = false, testWatch = false, stageStop = false,
  captionsMode = false, recoverCaptionMoves = false, onScan, onLoneWake, loneMs = 4000 }) {
  const blocks = new Map();
  // #234: `activity` counts text heard from people; one pending reply at a time
  let activity = 0, lone = null;
  const ownNames = selfNames.map((name) => name.trim().toLowerCase());

  function invalidate(slot) {
    if (!slot.cardKey) return;
    onCardCorrection?.(slot.identity);
    delete slot.cardKey;
  }

  function dropLone() {
    clock.clearTimeout(lone?.timer);
    lone = null;
  }

  function heard({ id, speaker, text, settled = false, source, origin }) {
    let block = blocks.get(id);
    if (!block) {
      block = { text: '', slots: [], timer: null, origin };
      blocks.set(id, block);
    }
    if (typeof speaker === 'string') {
      let label = speaker.trim().toLowerCase();
      while (true) {
        if (ownNames.includes(label)) {
          clock.clearTimeout(block.timer);
          if (lone?.block === block) dropLone();
          block.slots.forEach(invalidate);
          block.text = '';
          block.timer = null;
          return;
        }
        const stripped = label.replace(/\s*\([^)]*\)$/, '');
        if (stripped === label) break;
        label = stripped;
      }
    }
    if (text === block.text && !settled) return;
    if (text !== block.text) {
      activity++;
      dropLone();
    }

    block.text = text;
    block.speaker = speaker;
    clock.clearTimeout(block.timer);

    const pattern = captionsMode && source !== 'audio' ? CAPTION_WAKE : WAKE;
    if (new RegExp(pattern).test(text)) {
      const dispatch = (correctionsOnly = false) => {
        const wake = new RegExp(pattern);
        let match = wake.exec(block.text);
        let i = 0;
        // #190: what the hearing kept after each wake, reported once per full scan
        const remainders = [];
        let dispatched = false;
        while (match) {
          const next = wake.exec(block.text);
          const rest = block.text.slice(match.index + match[0].length);
          const addressed = block.text.slice(match.index + match[0].length, next?.index ?? block.text.length)
            .replace(/^[\s,.:;!?…–—-]+/, '').trim();
          // punctuation-insensitive ("FCT-163" = "FCT 163"), so an edit to punctuation alone is the same request
          const n = addressed.toLowerCase().replace(/[^\p{L}\p{N}\s]+/gu, ' ').replace(/\s+/g, ' ').trim();
          const slot = block.slots[i] ??= { history: [], moved: false, watched: false, stopped: false };
          const watch = testWatch && TEST_WATCH.exec(addressed);
          const stop = stageStop && STOP.exec(addressed);
          const key = watch ? undefined : cardTarget(addressed);
          const comment = COMMENT.exec(addressed);
          const change = PLAN_CHANGE.exec(addressed);
          const kind = watch ? 'watch' : key === null ? 'share-clarify' : key ? 'share' : LEAVE.test(addressed) ? 'leave' : SHARE.test(addressed) ? 'share' : INVESTIGATE.test(addressed) ? 'investigate'
            : stop ? 'stop' : stageStop && !STOP_OTHER_TOPIC.test(addressed) && STOP_UNCLEAR.test(addressed) ? 'stop-clarify'
              : comment ? 'comment' : COMMENT_UNCLEAR.test(addressed) ? 'comment-clarify'
              : change ? 'plan-change' : PLAN_CHANGE_UNCLEAR.test(addressed) ? 'plan-change-clarify'
              : notes && NOTES.test(addressed) ? 'notes' : notes && (NOTE.test(addressed) || NOTE_MISHEARD.test(addressed)) ? 'note' : ACTION.test(addressed) ? 'action' : STANDUP.test(addressed) ? 'standup' : NEXT.test(addressed) ? 'next' : 'question';
          const bare = pattern === CAPTION_WAKE && match.index === 0 && BARE.test(match[0]);
          const accepted = !COMPOUND.test(rest) && (match.groups.greet || SEP.test(rest) || bare && (kind === 'note'
            || kind === 'share' && (key || BARE_SHARE.test(addressed)) || kind === 'action' && BARE_ACTION.test(addressed)
            || REPLACES.has(kind) || TAKES_BACK.has(kind) && slot.commented));
          if (accepted) remainders.push(addressed);
          if (!accepted || slot.cardKey !== key) invalidate(slot);
          const move = kind === 'action' && recoverCaptionMoves && captionsMode && source !== 'audio' ? MOVE.exec(n) : null;
          const canDispatchMove = !move || (!slot.moved && !MOVE_FRAGMENT.test(n.slice(move[0].length)));
          // Remember dispatched text only. An incomplete move may be completed after the quiet window.
          // A fragment can grow into a watch or stop. Each complete request dispatches once per slot.
          // #192: a quiet partial is not the request, so a longer text may still follow it.
          const open = !/[.!?…]/.test(addressed);
          const word = open && (kind === 'question' || kind === 'action') && !/\s/.test(addressed);
          const cut = open && kind === 'question';
          const canDispatch = watch
            ? !slot.watched && block.origin === origin
            : kind === 'stop' ? !slot.stopped
              // #217: a grown or rewritten body dispatches again and replaces the pending one
              : REPLACES.has(kind) || TAKES_BACK.has(kind) && slot.commented ? slot.commented !== n
              : key ? slot.cardKey !== key : !slot.history.some((seen) => seen.n.startsWith(n) || n.startsWith(seen.n) && !(seen.word || seen.cut && kind !== 'question'));
          // A final edit to the leave that closed watch intake must not interrupt its farewell.
          const replayedLeave = kind === 'leave' && slot.leaveOrigin && slot.leaveOrigin !== origin;
          if (!correctionsOnly && accepted && n && canDispatchMove && canDispatch && !replayedLeave) {
            if (kind === 'leave' && testWatch) slot.leaveOrigin = origin;
            if (watch) slot.watched = true;
            if (kind === 'stop') slot.stopped = true;
            const takesBack = TAKES_BACK.has(kind) && !!slot.commented;
            if (REPLACES.has(kind) || takesBack) slot.commented = n;
            if (key) {
              slot.cardKey = key;
              slot.identity ??= {};
            } else slot.history.push({ n, word, cut });
            if (move && !word) slot.moved = true;
            const ask = ASK_PROVIDER.exec(addressed);
            const second = SECOND_OPINION.exec(addressed);
            const providerRequest = ask ? { provider: /^claude$/i.test(ask[1]) ? 'anthropic' : /^open/i.test(ask[1]) ? 'openai' : 'google', text: ask[2] }
              : second ? { secondOpinion: true, text: second[1] } : null;
            dispatched = slot.sent = true;
            onAddressed({
              kind, ...(watch ? { key: `FCT-${watch[1]}`, origin } : {}),
              ...(kind === 'stop' ? { target: { card_key: `FCT-${stop[2]}`, stage: STOP_STAGE[stop[1].toLowerCase()] } } : {}),
              ...(kind === 'comment' ? { target: { card_key: `FCT-${comment[1]}`, body: comment[2], slot: slot.identity ??= {} } } : {}),
              ...(kind === 'plan-change' ? { target: { card_key: `FCT-${change[1]}`, change: change[2], slot: slot.identity ??= {} } } : {}),
              ...(takesBack ? { target: { slot: slot.identity } } : {}),
              ...(key ? { target: { view: 'card', card_key: key, slot: slot.identity } } : {}),
              text: addressed, speaker: block.speaker, id, ...(providerRequest ? { providerRequest } : {}),
            });
          }
          i++;
          match = next;
        }
        block.slots.slice(i).forEach(invalidate);
        if (onLoneWake && !correctionsOnly && !block.lone && lone?.block !== block && !block.slots[i - 1]?.sent
          && (pattern === CAPTION_WAKE ? CAPTION_LONE : LONE).test(block.text)) {
          dropLone();
          const at = activity;
          lone = { block, timer: clock.setTimeout(() => {
            lone = null;
            block.lone = true;
            onLoneWake({ id, cancelled: () => activity !== at });
          }, loneMs) };
        }
        if (!correctionsOnly) onScan?.({ id, text: block.text, dispatched, remainders });
      };
      if (settled) dispatch();
      else {
        if (block.slots.some((slot) => slot.cardKey)) dispatch(true);
        // #197: an unpunctuated leave may be a cut "stop the build", and leaving cannot be undone
        const last = text.split(new RegExp(pattern)).at(-1).replace(/^[\s,.:;!?…–—-]+/, '');
        // #217, #218: a pause in the middle would cut the text
        const held = pattern === CAPTION_WAKE && LEAVE.test(last) && !/[.!?…;]/.test(last) || COMMENT_UNCLEAR.test(last) || PLAN_CHANGE_UNCLEAR.test(last);
        block.timer = clock.setTimeout(dispatch, held ? quietMs * 3 : quietMs);
      }
    } else block.slots.forEach(invalidate);
  }

  return { heard };
}

module.exports = { createHearing, SELF_NAMES };
