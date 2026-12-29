import test from 'node:test';
import assert from 'node:assert/strict';
import latest from '../api/latest.js';
import download from '../api/download.js';

const repo = 'example/conductor-releases';
const url = `https://github.com/${repo}/releases/download/v1.0.0/setup.exe`;
const manifest = { version: '1.0.0', platforms: { 'windows-x86_64': { url, signature: 'signed' } } };

async function request(t, handler, body = manifest, repository = repo) {
  const old = process.env.GITHUB_RELEASES_REPO;
  t.after(() => {
    if (old === undefined) delete process.env.GITHUB_RELEASES_REPO;
    else process.env.GITHUB_RELEASES_REPO = old;
  });
  if (repository === null) delete process.env.GITHUB_RELEASES_REPO;
  else process.env.GITHUB_RELEASES_REPO = repository;
  const fetch = t.mock.method(globalThis, 'fetch', async () =>
    body instanceof Response ? body : Response.json(body));
  const res = {
    headers: {},
    setHeader(key, value) { this.headers[key] = value; },
    status(code) { this.code = code; return this; },
    json(value) { this.body = value; },
    redirect(code, location) { this.code = code; this.location = location; },
  };
  await handler({}, res);
  assert.equal(fetch.mock.calls[0]?.arguments[0], repository === repo
    ? `https://github.com/${repo}/releases/latest/download/latest.json` : undefined);
  return res;
}

test('latest serves the signed manifest', async t => {
  const res = await request(t, latest);
  assert.equal(res.code, 200);
  assert.deepEqual(res.body, manifest);
  assert.equal(res.headers['Cache-Control'], 'public, s-maxage=60, stale-while-revalidate=300');
});
for (const repository of [null, 'bad/../repo']) {
  test('unconfigured or invalid repo ' + repository, async t => {
    assert.equal((await request(t, latest, manifest, repository)).code, 503);
  });
}
for (const [name, body] of Object.entries({
  malformed: new Response('{'), missing: {}, upstream: new Response('', { status: 404 }),
})) {
  test(name + ' returns clean 503', async t => {
    const res = await request(t, latest, body);
    assert.equal(res.code, 503);
    assert.deepEqual(res.body, { error: 'Release unavailable' });
  });
}
test('download redirects to GitHub', async t => {
  const res = await request(t, download);
  assert.equal(res.code, 302);
  assert.equal(res.location, url);
  assert.equal(res.headers['Cache-Control'], 'public, s-maxage=60');
});
for (const origin of ['http://github.com', 'https://github.com.example.org', 'https://github.com@evil.example']) {
  test('rejects ' + origin, async t => {
    const body = structuredClone(manifest);
    body.platforms['windows-x86_64'].url = url.replace('https://github.com', origin);
    assert.equal((await request(t, download, body)).code, 503);
  });
}
