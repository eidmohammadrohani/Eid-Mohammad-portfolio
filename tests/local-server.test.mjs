import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createLocalServer} from '../scripts/local-server.mjs';

async function fixture(t) {
  const rootDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'eid-portfolio-test-'));
  const server = createLocalServer({rootDirectory});
  await new Promise((resolve, reject) => {server.once('error', reject); server.listen(0, '127.0.0.1', resolve);});
  const origin = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
    // This fixture path is created by mkdtemp inside the OS temporary directory.
    fs.rmSync(rootDirectory, {recursive: true, force: true});
  });
  const request = (route, method = 'GET', body, headers = {}) => fetch(origin + route, {
    method, headers: {origin, 'content-type': 'application/json', ...headers},
    ...(body === undefined ? {} : {body: JSON.stringify(body)})
  });
  return {origin, request, rootDirectory};
}

const credentials = {password: 'local-test-password-2026', confirmation: 'local-test-password-2026'};

test('local setup validates origin and passwords, creates credentials once and signs in immediately', async t => {
  const {request, rootDirectory} = await fixture(t);
  assert.deepEqual(await (await request('/api/session')).json(), {admin: false, local: true, configured: false});
  assert.equal((await request('/api/setup', 'POST', credentials, {origin: 'https://other.example'})).status, 403);
  assert.equal((await request('/api/setup', 'POST', credentials, {host: 'attacker.example', origin: 'http://attacker.example'})).status, 403);
  assert.equal((await request('/api/setup', 'POST', {...credentials, confirmation: 'different'})).status, 400);
  assert.equal((await request('/api/setup', 'POST', null)).status, 400);
  assert.equal((await request('/api/setup', 'POST', {password: 'short', confirmation: 'short'})).status, 400);
  assert.equal(fs.existsSync(path.join(rootDirectory, '.env')), false);

  const setup = await request('/api/setup', 'POST', credentials);
  assert.equal(setup.status, 201);
  const cookie = setup.headers.get('set-cookie').split(';')[0];
  const env = fs.readFileSync(path.join(rootDirectory, '.env'), 'utf8');
  assert.match(env, /LOCAL_PASSWORD_HASH=[a-f0-9]{32}:[a-f0-9]{128}/);
  assert.match(env, /LOCAL_SESSION_SECRET=[a-f0-9]{64}/);
  assert.equal(env.includes(credentials.password), false);
  assert.deepEqual(await (await request('/api/session', 'GET', undefined, {cookie})).json(), {admin: true, local: true, configured: true});
  assert.equal((await request('/api/setup', 'POST', {password: 'replacement-password', confirmation: 'replacement-password'})).status, 409);
  assert.equal(fs.readFileSync(path.join(rootDirectory, '.env'), 'utf8'), env);
  assert.equal((await (await request('/api/session')).json()).admin, false);
});

test('local authentication rejects spoofed identity and persists authorized dynamic content', async t => {
  const {request, rootDirectory} = await fixture(t);
  const setup = await request('/api/setup', 'POST', credentials);
  const cookie = setup.headers.get('set-cookie').split(';')[0];
  const loaded = await request('/api/content');
  const data = await loaded.json();
  const etag = loaded.headers.get('etag');
  data.words.en.hero = 'A locally saved portfolio update';
  data.socials = [{id: 'github', platform: 'github', label: 'GitHub', url: data.profile.github}, {id: 'linkedin', platform: 'linkedin', label: 'LinkedIn', url: ''}];
  data.settings = {defaultLanguage: 'ps', defaultTheme: 'light', showAvailability: true};
  Object.assign(data.projects[0], {repo: 'https://github.com/example/project', status: 'in-progress', featured: true, visible: true, image: ''});
  const spoof = await request('/api/content', 'PUT', data, {'if-match': etag, 'oai-authenticated-user-id': 'fake', 'oai-authenticated-user-email': 'eidmohammadrohani@gmail.com'});
  assert.equal(spoof.status, 401);
  const saved = await request('/api/content', 'PUT', data, {cookie, 'if-match': etag});
  assert.equal(saved.status, 200);
  assert.equal((await saved.json()).revision, 1);
  assert.equal((await (await request('/api/content')).json()).words.en.hero, data.words.en.hero);
  assert.equal(JSON.parse(fs.readFileSync(path.join(rootDirectory, '.data/portfolio/content.json'), 'utf8')).socials[1].url, '');
  assert.equal((await request('/api/content', 'PUT', data, {cookie, 'if-match': etag})).status, 409);
  assert.equal((await request('/api/login', 'POST', {password: 'wrong-password-value'})).status, 401);
  assert.equal((await request('/api/login', 'POST', {password: credentials.password})).status, 200);
  assert.equal((await request('/api/session', 'GET', undefined, {cookie: 'eid_admin=invalid.signature'})).status, 200);
  assert.equal((await (await request('/api/session', 'GET', undefined, {cookie: 'eid_admin=invalid.signature'})).json()).admin, false);
  assert.equal((await request('/api/logout', 'POST', undefined, {cookie, origin: 'https://other.example'})).status, 403);
});

test('concurrent local saves reject the stale writer', async t => {
  const {request} = await fixture(t);
  const setup = await request('/api/setup', 'POST', credentials);
  const cookie = setup.headers.get('set-cookie').split(';')[0];
  const loaded = await request('/api/content');
  const data = await loaded.json();
  const headers = {cookie, 'if-match': loaded.headers.get('etag')};
  const results = await Promise.all([request('/api/content', 'PUT', data, headers), request('/api/content', 'PUT', data, headers)]);
  assert.deepEqual(results.map(result => result.status).sort(), [200, 409]);
});
