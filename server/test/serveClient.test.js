import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { serveClient } from '../src/shared/serveClient.js';
import { startApp } from './helpers.js';

function createBuild(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'studycircle-'));
  t.after(() => fs.rmSync(directory, { recursive: true }));
  fs.mkdirSync(path.join(directory, 'assets'));
  fs.writeFileSync(path.join(directory, 'index.html'), '<p>client</p>');
  fs.writeFileSync(path.join(directory, 'assets', 'index-abc.js'), 'export {};');
  return directory;
}

test('client pages and assets come from the server', async (t) => {
  const { url } = await startApp(t, {}, { clientDirectory: createBuild(t) });
  for (const page of ['/', '/groups/7']) {
    const res = await fetch(`${url}${page}`);
    assert.equal(res.status, 200);
    assert.equal(await res.text(), '<p>client</p>');
    assert.match(res.headers.get('content-security-policy'), /script-src 'self'/);
    assert.match(res.headers.get('cache-control'), /max-age=0/);
  }

  const asset = await fetch(`${url}/assets/index-abc.js`);
  assert.match(asset.headers.get('content-type'), /javascript/);
  assert.match(asset.headers.get('cache-control'), /immutable/);
});

test('missing assets and API paths are not answered with the client page', async (t) => {
  const { url } = await startApp(t, {}, { clientDirectory: createBuild(t) });
  for (const missing of ['/assets/old.js', '/api/nothing']) {
    const res = await fetch(`${url}${missing}`);
    assert.equal(res.status, 404);
    assert.equal((await res.json()).error.code, 'NOT_FOUND');
  }
});

test('files outside the client build cannot be read', async (t) => {
  const directory = createBuild(t);
  const { url } = await startApp(t, {}, { clientDirectory: directory });
  fs.writeFileSync(`${directory}-secret.txt`, 'secret');
  t.after(() => fs.rmSync(`${directory}-secret.txt`));
  const name = path.basename(directory);
  for (const attempt of [`/..%2f${name}-secret.txt`, `/assets/..%2f..%2f${name}-secret.txt`]) {
    assert.doesNotMatch(await (await fetch(`${url}${attempt}`)).text(), /secret$/);
  }
});

test('a missing client build is reported at start-up', () => {
  assert.throws(() => serveClient(path.join(os.tmpdir(), 'studycircle-no-build')), /npm run build/);
});
