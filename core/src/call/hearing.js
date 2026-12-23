'use strict';

function wakePattern(greetings) {
  return new RegExp(String.raw`(?:^[\s"'“‘(]*|[.!?…]\s+)(?:(?<greet>${greetings})(?:,\s*|\s+)|(?:hey|hi|hello|ok|okay)(?:[,!.]+\s*|\s+))?factor(?:y|ies)\b`, 'gi');
}
const WAKE = wakePattern('hey|hi|hello');
const CAPTION_WAKE = wakePattern('hey|hi|hello|k|kay');
const SEP = /^\s*(?:[,.!?:;…–—]|-+(?:\s|$))/;
// a possessive or hyphenated name ("Factory's", "factory-floor") ends the request before it but never wakes
const COMPOUND = /^(?:['’]|[-\u2010\u2011]\w)/;
// a leave command must START the utterance and end it or a clause ("leave; give a standup" leaves,
// "why did the build stop?" and "should we leave FCT-1 blocked?" are questions)
const LEAVE = /^[\s,.:;-]*(?:please\s+)?(?:leave(?: the call)?|go away|goodbye|stop|you can go)(?:\s+(?:please|now|thanks|thank you))*\s*(?:[.!?;]|$)/i;
// a change request must START with a change verb (optionally "please" / "can you"); "run the standup" stays a standup
const ACTION = /^[\s,.:;-]*(?:please\s+)?(?:(?:can|could|would|will) you\s+(?:please\s+)?)?(?:create|make|add|update|change|rename|move|put|re-?prioriti[sz]e|prioriti[sz]e|run|start|build|plan|test|resume)\b(?!\s+(?:the\s+|a\s+|my\s+)?stand[ -]?up\b)/i;
const TEST_WATCH = /^tell me when the tests on fct(?:\s*-\s*|\s+)(\d+) finish[.!?…]*$/i;
const MOVE = /^(?:please )?(?:(?:can|could|would|will) you (?:please )?)?(?:move|put)\b/;
const MOVE_FRAGMENT = /^(?: card)? [a-z][a-z0-9]* ?\d+(?: to)?$/;
// a share request starts with a display verb and names the board or screen
const SHARE = /^(?=[\s\S]*\b(?:board|screen)\b)[\s,.:;-]*(?:please[,\s]+)?(?:(?:can|could|would|will) you\s+(?:please\s+)?)?(?:show|display|share|bring(?:\s+up|\s+(?:the|your)\s+(?:board|screen)\s+up)|pull\s+up|put(?:\s+(?:the|your)\s+(?:board|screen))?\s+up)\b/i;
// an investigation request starts with investigate / find out / look into / "open a terminal ... and ..."
const INVESTIGATE = /^[\s,.:;-]*(?:please\s+)?(?:(?:can|could|would|will) you\s+(?:please\s+)?)?(?:investigate|find out|look into|open an? terminal\b.*\band\b)/i;
const STANDUP = /\bstand[ -]?up\b/i;
const NEXT = /^[\s,.:;-]*(?:please[,\s]+)?what(?:['’]s|\s+is)\s+next(?:[,\s]+please)?\s*[?.!]*$/i;
const ASK = '^[\\s,.:;-]*(?:please[,\\s]+)?(?:(?:can|could|would|will) you\\s+(?:please\\s+)?)?';
const DISPLAY = new RegExp(ASK + String.raw`(?:show|display|share|bring\s+up|pull\s+up|put\s+up)(?=[\s\p{P}\p{S}])`, 'iu');
function cardTarget(text) {
  const verb = DISPLAY.exec(text);
  if (!verb && !SHARE.test(text)) return;
  const remainder = text.slice(verb?.[0].length ?? 0).trimStart();
  const rest = remainder.replace(/^[\s\p{P}\p{S}]+/u, '');
  const exact = /^(?:card\s+)?([a-z][a-z0-9]+-\d+)[.!?…]*$/i.exec(rest);
  if (exact && exact[1].length <= 16) return exact[1].toUpperCase();
  if (/\bcard\b|\b[a-z][a-z0-9]*-(?:\d|(?=[\s.!?…]|$))|^fct\b/i.test(rest) || /^-\d/.test(remainder)) return null;
}
// a note request names what to record; a noun use ("a note-taking card", "blocker count") is not one
const NOTE = new RegExp(`${ASK}(?:(?:take|make|add)\\s+a\\s+note(?![-\\w])(?:\\s*[:,]|\\s+(?:that|to|of|about)\\b|\\s*$)|note(?![-\\w])|decision(?:\\s*[:,]|\\s+(?:is|was)\\b)|we(?:\\s+have|['’]ve)?\\s+decided\\b|action(?:\\s+item)?\\s+for\\s+\\w|blocker(?:\\s*[:,]|\\s+(?:is|on)\\b))`, 'i');
// the headline request is the whole utterance
const NOTES = new RegExp(`${ASK}(?:what\\s+did\\s+you\\s+note(?:\\s+down)?|read\\s+(?:me\\s+)?(?:back\\s+)?the\\s+notes|what\\s+are\\s+the\\s+notes)(?:\\s+(?:please|so far))?\\s*[?.!]*$`, 'i');
const ASK_PROVIDER = /^(?:please\s+)?ask\s+(open\s*ai|claude|gemini|geminy|jemini|gem\s+in\s+i)\b[\s,:-]*(.*)$/i;
const SECOND_OPINION = /^(?:please\s+)?(?:(?:give me|get|can i get)\s+)?(?:a\s+)?second opinion\b(?:\s+(?:on|about))?[\s,:?-]*(.*)$/i;

// keep old caption labels for rollback; the bot's own speech never wakes it (#62)
const SELF_NAMES = Object.freeze(['You', 'Factory (AI)', 'RFactory Bot (AI)', 'RFactory Bot']);

function createHearing({ quietMs = 1500, clock = globalThis, onAddressed, onCardCorrection, selfNames = SELF_NAMES, notes = false, testWatch = false,
  captionsMode = false, recoverCaptionMoves = false }) {
  const blocks = new Map();
  const ownNames = selfNames.map((name) => name.trim().toLowerCase());

  function invalidate(slot) {
    if (!slot.cardKey) return;
    onCardCorrection?.(slot.identity);
    delete slot.cardKey;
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

    block.text = text;
    block.speaker = speaker;
    clock.clearTimeout(block.timer);

    const pattern = captionsMode && source !== 'audio' ? CAPTION_WAKE : WAKE;
    if (new RegExp(pattern).test(text)) {
      const dispatch = (correctionsOnly = false) => {
        const wake = new RegExp(pattern);
        let match = wake.exec(block.text);
        let i = 0;
        while (match) {
          const next = wake.exec(block.text);
          const rest = block.text.slice(match.index + match[0].length);
          const accepted = !COMPOUND.test(rest) && (match.groups.greet || SEP.test(rest));
          const addressed = block.text.slice(match.index + match[0].length, next?.index ?? block.text.length)
            .replace(/^[\s,.:;!?…–—-]+/, '').trim();
          // punctuation-insensitive ("FCT-163" = "FCT 163"), so an edit to punctuation alone is the same request
          const n = addressed.toLowerCase().replace(/[^\p{L}\p{N}\s]+/gu, ' ').replace(/\s+/g, ' ').trim();
          const slot = block.slots[i] ??= { history: [], moved: false, watched: false };
          const watch = testWatch && TEST_WATCH.exec(addressed);
          const key = watch ? undefined : cardTarget(addressed);
          if (!accepted || slot.cardKey !== key) invalidate(slot);
          const kind = watch ? 'watch' : key === null ? 'share-clarify' : key ? 'share' : LEAVE.test(addressed) ? 'leave' : SHARE.test(addressed) ? 'share' : INVESTIGATE.test(addressed) ? 'investigate' : notes && NOTES.test(addressed) ? 'notes' : notes && NOTE.test(addressed) ? 'note' : ACTION.test(addressed) ? 'action' : STANDUP.test(addressed) ? 'standup' : NEXT.test(addressed) ? 'next' : 'question';
          const move = kind === 'action' && recoverCaptionMoves && captionsMode && source !== 'audio' ? MOVE.exec(n) : null;
          const canDispatchMove = !move || (!slot.moved && !MOVE_FRAGMENT.test(n.slice(move[0].length)));
          // Remember dispatched text only. An incomplete move may be completed after the quiet window.
          // A question fragment can grow into a watch. Only the first complete watch owns this slot.
          const canDispatch = watch
            ? !slot.watched && block.origin === origin
            : key ? slot.cardKey !== key : !slot.history.some((seen) => n.startsWith(seen) || seen.startsWith(n));
          // A final edit to the leave that closed watch intake must not interrupt its farewell.
          const replayedLeave = kind === 'leave' && slot.leaveOrigin && slot.leaveOrigin !== origin;
          if (!correctionsOnly && accepted && n && canDispatchMove && canDispatch && !replayedLeave) {
            if (kind === 'leave' && testWatch) slot.leaveOrigin = origin;
            if (watch) slot.watched = true;
            if (key) {
              slot.cardKey = key;
              slot.identity ??= {};
            } else slot.history.push(n);
            if (move) slot.moved = true;
            const ask = ASK_PROVIDER.exec(addressed);
            const second = SECOND_OPINION.exec(addressed);
            const providerRequest = ask ? { provider: /^claude$/i.test(ask[1]) ? 'anthropic' : /^open/i.test(ask[1]) ? 'openai' : 'google', text: ask[2] }
              : second ? { secondOpinion: true, text: second[1] } : null;
            onAddressed({
              kind, ...(watch ? { key: `FCT-${watch[1]}`, origin } : {}),
              ...(key ? { target: { view: 'card', card_key: key, slot: slot.identity } } : {}),
              text: addressed, speaker: block.speaker, id, ...(providerRequest ? { providerRequest } : {}),
            });
          }
          i++;
          match = next;
        }
        block.slots.slice(i).forEach(invalidate);
      };
      if (settled) dispatch();
      else {
        if (block.slots.some((slot) => slot.cardKey)) dispatch(true);
        block.timer = clock.setTimeout(dispatch, quietMs);
      }
    } else block.slots.forEach(invalidate);
  }

  return { heard };
}

module.exports = { createHearing, SELF_NAMES };
