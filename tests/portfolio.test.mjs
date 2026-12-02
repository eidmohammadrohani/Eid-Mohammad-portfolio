import test from "node:test";
import assert from "node:assert/strict";
import {LANGUAGE_KEY, THEME_KEY, initialPreference, readPreference, validatePreference} from "../src/utils/preferences.js";
import {filterProjects} from "../src/utils/projects.js";
import {withBasePath} from "../src/utils/paths.js";

test("GitHub Pages assets use the repository prefix while local routes stay at root", () => {
  assert.equal(withBasePath("/eid-kharoti.jpg", "/Eid-Mohammad-portfolio/"), "/Eid-Mohammad-portfolio/eid-kharoti.jpg");
  assert.equal(withBasePath("/admin", "/"), "/admin");
  assert.equal(withBasePath("/media/photo.webp", "/portfolio"), "/portfolio/media/photo.webp");
  assert.equal(withBasePath("https://example.com/image.jpg", "/portfolio/"), "https://example.com/image.jpg");
  assert.equal(withBasePath("//example.com/image.jpg", "/portfolio/"), "//example.com/image.jpg");
  assert.equal(withBasePath("#work", "/portfolio/"), "#work");
});

test("invalid saved preferences fall back to dashboard defaults", () => {
  const settings = {defaultLanguage: "ps", defaultTheme: "dark"};
  assert.equal(validatePreference(LANGUAGE_KEY, "invalid") ?? settings.defaultLanguage, "ps");
  assert.equal(validatePreference(THEME_KEY, "invalid") ?? settings.defaultTheme, "dark");
  assert.equal(validatePreference(LANGUAGE_KEY, null), null);
  assert.equal(validatePreference(LANGUAGE_KEY, "en"), "en");
  assert.equal(validatePreference(THEME_KEY, "light"), "light");
});

test("pre-rendered HTML hydrates from defaults before restoring saved visitor choices", () => {
  const previousWindow = globalThis.window;
  const previousDocument = globalThis.document;
  let reads = 0;
  const root = {dataset: {prerendered: "true"}};
  try {
    globalThis.document = {getElementById: () => root};
    globalThis.window = {localStorage: {getItem: () => { reads++; return "en"; }}};
    assert.equal(initialPreference(LANGUAGE_KEY), null);
    assert.equal(reads, 0);
    assert.equal(readPreference(LANGUAGE_KEY), "en");
    root.dataset.prerendered = "false";
    assert.equal(initialPreference(LANGUAGE_KEY), "en");
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
  }
});

test("project search includes bilingual details and respects category filters", () => {
  const projects = [
    {id: "one", name: "Notes", category: "web", detail: "Offline notebooks", psDetail: "د یادښتونو ساتل"},
    {id: "two", name: "Records", category: "management", type: "Java · MySQL"},
  ];
  assert.deepEqual(filterProjects(projects, "all", " OFFLINE ").map(p => p.id), ["one"]);
  assert.deepEqual(filterProjects(projects, "all", "یادښتونو").map(p => p.id), ["one"]);
  assert.deepEqual(filterProjects(projects, "management", "offline"), []);
  assert.deepEqual(filterProjects(projects, "management", "mysql").map(p => p.id), ["two"]);
  assert.deepEqual(filterProjects(projects, "all", " "), projects);
});
