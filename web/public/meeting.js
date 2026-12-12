'use strict';

const endpoint = '/api' + location.pathname;
const get = (id) => document.getElementById(id);
const labels = { joining: 'Joining', 'in-call': 'In call', ended: 'Ended', interrupted: 'Interrupted' };
const questionStates = { queued: 'Queued', working: 'Working on your question…', answered: 'Answered', failed: 'Question failed' };
const recapStates = { 'awaiting-approval': 'Awaiting approval', saved: 'Saved', unavailable: 'No saved recap' };
const writeHeaders = { 'Content-Type': 'application/json', 'X-RFactory-Action': '1' };
let live = false;
let stream;
let retry;
let asking = false;
let current;

function projectLink(href) {
  return typeof href === 'string' && /^\/p\/[a-zA-Z0-9_%.-]+#(?:notes|actions|share|investigation)$/.test(href);
}

function link(label, href) {
  const node = document.createElement('a');
  node.textContent = label;
  node.href = href;
  return node;
}

function listSources(sources) {
  const list = get('question-sources');
  list.replaceChildren();
  for (const source of sources ?? []) {
    try {
      const url = new URL(source.url);
      if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) continue;
      const node = link(source.label || source.ref || 'Source', url.href);
      node.rel = 'noreferrer';
      list.appendChild(document.createElement('li')).appendChild(node);
    } catch { /* omit unrecognised sources */ }
  }
  list.hidden = !list.firstChild;
}

function unavailable(message = 'Meeting unavailable') {
  current = undefined;
  live = false;
  stream?.close();
  stream = undefined;
  get('meeting-status').textContent = message;
  for (const id of ['meeting-question', 'meeting-recap', 'meeting-work']) get(id).hidden = true;
}

function render(meeting) {
  current = meeting;
  live = ['joining', 'in-call'].includes(meeting.state);
  get('meeting-title').textContent = meeting.project.name;
  get('meeting-date').textContent = new Date(meeting.started_at).toLocaleString();
  get('meeting-status').textContent = [labels[meeting.state] || meeting.state, meeting.hearing?.replaceAll('-', ' ')].filter(Boolean).join(' · ');
  get('meeting-question').hidden = !live;
  const pending = ['queued', 'working'].includes(meeting.question?.state);
  get('question-text').disabled = !meeting.can_ask || pending || asking;
  get('question-form').querySelector('button').disabled = get('question-text').disabled;
  get('question-state').textContent = questionStates[meeting.question?.state] ||
    (meeting.can_ask ? 'Only you can see this exchange.' : 'Questions open when Factory joins.');
  get('asked-text').textContent = meeting.question?.text ?? '';
  get('asked-text').hidden = !meeting.question?.text;
  get('question-answer').textContent = meeting.question?.answer ?? '';
  get('question-answer').hidden = !meeting.question?.answer;
  listSources(meeting.question?.sources);

  get('meeting-recap').hidden = live;
  get('recap-state').textContent = recapStates[meeting.recap.state];
  const review = get('recap-review');
  review.hidden = !projectLink(meeting.recap.review_href);
  if (!review.hidden) review.href = meeting.recap.review_href;
  get('recap-markdown').textContent = meeting.recap.markdown ?? '';
  get('recap-markdown').hidden = meeting.recap.state !== 'saved';
  get('meeting-delete').hidden = !meeting.can_delete;

  const work = get('meeting-outcomes');
  work.replaceChildren();
  for (const outcome of meeting.outcomes) {
    const label = `${outcome.kind.replaceAll('-', ' ')} · ${outcome.state.replaceAll('-', ' ')}`;
    const row = work.appendChild(document.createElement('li'));
    if (projectLink(outcome.href)) row.appendChild(link(label, outcome.href));
    else row.textContent = label;
  }
  get('meeting-work').hidden = !work.firstChild;
  if (!live) { stream?.close(); stream = undefined; }
}

async function refresh() {
  try {
    const response = await fetch(endpoint);
    if (!response.ok) return unavailable();
    render(await response.json());
    if (live && !stream) {
      stream = new EventSource(endpoint + '/events');
      stream.onmessage = ({ data }) => {
        const event = JSON.parse(data);
        if (event.type === 'meeting') render(event.meeting);
      };
      stream.onerror = () => {
        stream?.close();
        stream = undefined;
        clearTimeout(retry);
        retry = setTimeout(refresh, 1500);
      };
    }
  } catch { unavailable('Meeting connection lost'); }
}

get('question-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const input = get('question-text');
  if (asking || input.disabled || !input.value.trim()) return;
  asking = true;
  render(current);
  let error;
  try {
    const response = await fetch(endpoint + '/questions', {
      method: 'POST', headers: writeHeaders, body: JSON.stringify({ text: input.value.trim() }),
    });
    if (response.ok) input.value = '';
    else error = ({
      'stale-meeting': 'This meeting has ended.',
      'question-pending': 'Wait for your previous question to finish.',
      'queue-full': 'Factory is busy. Try again shortly.',
      'invalid-question': 'Enter a shorter question.',
    })[(await response.json()).error] ?? 'Could not send the question.';
  } catch { error = 'Could not send the question.'; }
  finally { asking = false; }
  await refresh();
  if (error) get('question-state').textContent = error;
});

get('meeting-delete').addEventListener('click', async () => {
  if (!current?.can_delete || !window.confirm('Delete this meeting record and its saved recap?')) return;
  try {
    const response = await fetch(endpoint, { method: 'DELETE', headers: writeHeaders });
    if (response.ok) return unavailable('Meeting record deleted');
  } catch { /* show the same safe error */ }
  get('recap-state').textContent = 'Could not delete the meeting record.';
});

window.addEventListener('focus', refresh);
refresh();
