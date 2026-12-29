import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Readable } from 'node:stream';
import test from 'node:test';
import feedback from '../api/feedback.js';

const report = { schemaVersion: 1, appVersion: '0.3.0', platform: 'linux', pipeline: 'quick-build',
  failureClass: 'failed', retryCount: 0, durationBucket: 'under-30s' };
report.fingerprint = createHash('sha256').update(JSON.stringify(report)).digest('hex').slice(0, 16);

async function post(t, body, token = 'fixture') {
  process.env.FEEDBACK_GITHUB_TOKEN = token;
  process.env.FEEDBACK_GITHUB_REPO = 'example/private';
  const send = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 201 }));
  const req = Object.assign(Readable.from([JSON.stringify(body)]), { method: 'POST', headers: {} });
  const res = {
    setHeader(key, value) { assert.equal(key, 'Cache-Control'); assert.equal(value, 'no-store'); },
    status(code) { this.code = code; return this; },
    json(data) { this.body = data; },
  };
  await feedback(req, res);
  assert.equal(send.mock.callCount(), res.code === 202 ? 1 : 0);
  return { ...res, call: send.mock.calls[0]?.arguments };
}

test('only canonical fields and receipt time reach GitHub', async t => {
  const { code, body, call } = await post(t, report);
  assert.equal(code, 202);
  assert.deepEqual(body, { ok: true });
  assert.equal(call[0], 'https://api.github.com/repos/example/private/issues');
  const issue = JSON.parse(call[1].body);
  assert.deepEqual(issue.labels, ['feedback']);
  assert.equal(issue.title, '[feedback] quick-build / failed (' + report.fingerprint + ')');
  const { receivedAt, ...fields } = JSON.parse(issue.body);
  assert.ok(Date.parse(receivedAt));
  assert.deepEqual(fields, report);
});
for (const [name, patch] of Object.entries({
  extra: { prompt: 'secret' }, invalid: { pipeline: '/private' }, retries: { retryCount: 11 },
  forged: { fingerprint: 'aaaaaaaaaaaaaaaa' },
})) test(name, async t => assert.equal((await post(t, { ...report, ...patch })).code, 400));
test('oversized', async t => assert.equal((await post(t, 'x'.repeat(2049))).code, 413));
test('missing token', async t => {
  const res = await post(t, report, '');
  assert.equal(res.code, 503);
  assert.deepEqual(res.body, { error: 'Feedback intake not configured' });
});
