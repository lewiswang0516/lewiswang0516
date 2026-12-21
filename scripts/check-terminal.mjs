import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const base = new URL(process.argv[2]);
for (const path of ['/', '/portfolio', '/favicon.ico', '/icon.svg', '/Lewis-Wang-Resume.pdf']) {
  const res = await fetch(new URL(path, base), { signal: AbortSignal.timeout(20000) });
  assert.equal(res.status, 200, path);
  if (path.includes('.')) {
    assert.deepEqual(Buffer.from(await res.arrayBuffer()), readFileSync((path.endsWith('pdf') ? 'public' : 'src/app') + path), path);
  } else {
    const html = await res.text();
    assert.match(html, /Lewis Wang/);
    assert.doesNotMatch(html, /Zane Wang/);
  }
  console.log('PASS', path);
}
for (const [question, pattern, source] of [
  ['How can I contact Lewis?', /@/],
  ['What is Piggy Way?', /guinea pig|rabbit/i, 'Project - Piggy Way'],
  ['What does Lewis do at Plus Also Studios?', /generative|LLM/i, 'Work experience'],
  ['What is the weather on Mars?', /only answer questions about Lewis/],
]) {
  const res = await fetch(new URL('/api/chat', base), {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }), signal: AbortSignal.timeout(45000),
  });
  assert.equal(res.status, 200);
  const events = (await res.text()).trim().split('\n\n').map(line => JSON.parse(line.slice(6)));
  assert.equal(events.at(-1).type, 'done', question);
  if (source) assert.ok(events[0].sources?.includes(source), question);
  const answer = events.filter(e => e.type === 'token').map(e => e.text).join('');
  assert.match(answer, pattern);
  assert.doesNotMatch(answer, /ASK ZANE|Zane Wang/i);
  console.log('PASS', question, events[0].sources ?? [], answer.length);
}
