import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const defaults = JSON.parse(fs.readFileSync('src/defaults.json', 'utf8'));
const source = fs.readFileSync('src/content.js', 'utf8').replace(
  /import\s+defaults\s+from\s+["']\.\/defaults\.json["'];?/,
  `const defaults = ${JSON.stringify(defaults)};`,
);
const {normalizeContent} = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

test('legacy saves keep personal content and receive new dashboard fields', () => {
  const saved = {
    revision: 8,
    profile: {email: 'owner@example.com', github: 'https://github.com/saved-owner', frontend: ['React', 'CSS']},
    words: {en: {hero: 'My saved headline', customLabel: 'My custom label'}, ps: {name: 'Saved name'}},
    projects: [{id: 'old-project', name: 'My existing project', category: 'management', type: 'Java · MySQL', desc: 'Saved description'}],
  };
  const content = normalizeContent(saved);

  assert.equal(content.revision, 8);
  assert.equal(content.profile.email, saved.profile.email);
  assert.deepEqual(content.profile.frontend, ['React', 'CSS']);
  assert.equal(content.words.en.hero, 'My saved headline');
  assert.equal(content.words.en.customLabel, 'My custom label');
  assert.equal(content.words.ps.name, 'Saved name');
  assert.equal(content.words.ps.dashboard, defaults.words.ps.dashboard);
  assert.equal(content.projects.length, 1);
  assert.equal(content.projects[0].id, 'old-project');
  assert.equal(content.projects[0].desc, 'Saved description');
  assert.equal(content.projects[0].category, 'management');
  assert.equal(content.projects[0].visible, true);
  assert.equal(content.projects[0].featured, false);
  assert.equal(content.projects[0].status, 'concept');
  assert.equal(content.projects[0].repo, '');
  assert.equal(content.projects[0].image, '');
  assert.equal(content.socials.find(social => social.platform === 'github').url, saved.profile.github);
  assert.deepEqual(content.settings, defaults.settings);

  content.profile.frontend.push('Vite');
  content.words.en.hero = 'Edited headline';
  content.projects[0].name = 'Edited project';
  assert.deepEqual(saved.profile.frontend, ['React', 'CSS']);
  assert.equal(saved.words.en.hero, 'My saved headline');
  assert.equal(saved.projects[0].name, 'My existing project');
});

test('intentional empty lists and explicit preferences survive normalization', () => {
  const content = normalizeContent({
    profile: {frontend: [], backend: [], tools: []},
    projects: [],
    socials: [],
    settings: {defaultLanguage: 'en', defaultTheme: 'dark', showAvailability: false},
  });

  assert.deepEqual(content.projects, []);
  assert.deepEqual(content.socials, []);
  for (const group of ['frontend', 'backend', 'tools']) assert.deepEqual(content.profile[group], []);
  assert.deepEqual(content.settings, {defaultLanguage: 'en', defaultTheme: 'dark', showAvailability: false});
});

test('imported collections receive unique IDs without changing existing valid IDs', () => {
  const content = normalizeContent({
    projects: [
      {name: 'Missing ID'},
      {id: 'project-1', name: 'Existing ID'},
      {id: 'project-1', name: 'Duplicate ID'},
      {id: 'custom-project', name: 'Custom ID'},
    ],
    socials: [
      {platform: 'website', label: 'Missing ID'},
      {id: 'social-1', platform: 'github', label: 'Existing ID'},
      {id: 'social-1', platform: 'website', label: 'Duplicate ID'},
    ],
  });

  for (const [collection, prefix] of [[content.projects, 'project'], [content.socials, 'social']]) {
    assert.equal(new Set(collection.map(item => item.id)).size, collection.length);
    assert.equal(collection[1].id, `${prefix}-1`);
    assert.equal(collection.filter(item => item.id === collection[2].id).length, 1);
  }
  assert.equal(content.projects[3].id, 'custom-project');
  assert.deepEqual(normalizeContent(content), content);
});

test('malformed backup values normalize to fields that portfolio and dashboard can render', () => {
  const content = normalizeContent({
    profile: {email: 42, frontend: ['React', null, 7], backend: 'invalid'},
    words: {en: {name: {unexpected: true}, hero: 42}, ps: []},
    projects: [null, [], 42, {id: 3, name: 'Recovered project', type: 42, desc: {}, visible: 'false', status: 'unknown'}],
    socials: [null, 'invalid', {id: 9, platform: {}, label: {}, url: 42}],
    settings: {defaultLanguage: {}, defaultTheme: 42, showAvailability: 'yes'},
  });

  assert.equal(content.profile.email, defaults.profile.email);
  assert.deepEqual(content.profile.frontend, ['React']);
  assert.deepEqual(content.profile.backend, defaults.profile.backend);
  assert.equal(content.words.en.name, defaults.words.en.name);
  assert.equal(content.words.en.hero, defaults.words.en.hero);
  assert.equal(content.words.ps.hero, defaults.words.ps.hero);
  assert.equal(content.projects.length, 1);
  assert.equal(typeof content.projects[0].id, 'string');
  assert.equal(content.projects[0].name, 'Recovered project');
  assert.doesNotThrow(() => content.projects[0].type.split(/[·,|]/));
  assert.equal(content.projects[0].desc, '');
  assert.equal(content.projects[0].visible, true);
  assert.equal(content.projects[0].status, 'concept');
  assert.equal(content.socials.length, 1);
  assert.doesNotThrow(() => content.socials.filter(social => social.url.trim()));
  assert.deepEqual(content.socials[0], {id: 'social-1', platform: 'website', label: '', url: ''});
  assert.deepEqual(content.settings, defaults.settings);
  for (const input of [null, undefined, 42, [], 'invalid']) {
    const fallback = normalizeContent(input);
    assert.deepEqual(fallback.words, defaults.words);
    assert.equal(fallback.projects.length, defaults.projects.length);
  }
});
