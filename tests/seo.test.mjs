import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createSeo } from "../scripts/seo.mjs";

const defaults = JSON.parse(fs.readFileSync("src/defaults.json", "utf8"));
const site = "https://eidmohammadrohani.github.io/Eid-Mohammad-portfolio/";
const structuredData = (head) => {
  const match = head.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/u);
  assert.ok(match, "the page contains parseable JSON-LD");
  return JSON.parse(match[1]);
};

test("the published identity, canonical and portrait retain the Pages repository path", () => {
  const original = structuredClone(defaults);
  const result = createSeo(defaults, site.slice(0, -1) + "?from=search#work");
  assert.equal(result.title, "Eid Mohammad Kharoti — Web Developer Portfolio");
  assert.equal(result.url, site);
  assert.ok(result.head.includes(`<link rel="canonical" href="${site}">`));
  assert.ok(result.head.includes('<meta name="robots" content="index, follow">'));
  assert.ok(result.head.includes('name="author" content="Eid Mohammad Kharoti"'));
  assert.ok(result.head.includes('property="og:url" content="' + site + '"'));
  assert.ok(result.head.includes('name="twitter:card" content="summary"'));

  const profile = structuredData(result.head);
  assert.equal(profile["@type"], "ProfilePage");
  assert.equal(profile.mainEntity["@type"], "Person");
  assert.equal(profile.mainEntity.name, "Eid Mohammad Kharoti");
  assert.equal(profile.mainEntity.alternateName, "عید محمد خروټی");
  assert.equal(profile.mainEntity.image, site + "eid-kharoti.jpg");
  assert.ok(profile.description.includes(defaults.words.en.intro));
  assert.ok(result.head.includes('property="og:image" content="' + site + 'eid-kharoti.jpg"'));
  assert.ok(result.head.includes('name="twitter:image" content="' + site + 'eid-kharoti.jpg"'));
  assert.deepEqual(defaults, original, "metadata generation does not mutate public content");
});

test("the sitemap contains only the real canonical page and no invented dates or section URLs", () => {
  const { sitemap } = createSeo(defaults, site);
  assert.equal((sitemap.match(/<loc>/gu) || []).length, 1);
  assert.ok(sitemap.includes(`<loc>${site}</loc>`));
  assert.doesNotMatch(sitemap, /lastmod|#work|#about|\/admin/u);
});

test("HTML and JSON-LD keep hostile profile text inert without losing its actual values", () => {
  const content = structuredClone(defaults);
  content.words.en.name = 'Eid </title><script>alert("name")</script> &';
  content.words.en.surname = '"Kharoti"';
  content.words.en.intro = 'Hello " onmouseover="alert(1) & <img src=x onerror=alert(2)> </script><!--';
  content.words.ps.name = 'عید </script><script>alert(3)</script>';
  const result = createSeo(content, site);
  assert.equal((result.head.match(/<script/gu) || []).length, 1);
  assert.equal((result.head.match(/<\/script>/gu) || []).length, 1);
  assert.equal((result.head.match(/<\/title>/gu) || []).length, 1);
  assert.doesNotMatch(result.head, /<img|<script>alert|<!--|" onmouseover="/u);
  assert.ok(result.head.includes("&lt;img"));
  assert.ok(result.head.includes("&quot; onmouseover=&quot;"));
  const profile = structuredData(result.head);
  assert.equal(profile.mainEntity.name, `${content.words.en.name} ${content.words.en.surname}`);
  assert.equal(profile.mainEntity.alternateName, `${content.words.ps.name} خروټی`);
  assert.equal(profile.description, `${profile.mainEntity.name} — ${content.words.en.intro}`);
});

test("URL encoding and XML escaping preserve spaces, Unicode and ampersands", () => {
  const content = structuredClone(defaults);
  content.profile.photo = '/portraits/عید محمد & "portrait".jpg?size=400&crop=face';
  const result = createSeo(content, "https://example.com/my portfolio&friends/");
  assert.equal(result.url, "https://example.com/my%20portfolio&friends/");
  assert.ok(result.head.includes('href="https://example.com/my%20portfolio&amp;friends/"'));
  assert.ok(result.sitemap.includes("<loc>https://example.com/my%20portfolio&amp;friends/</loc>"));
  const image = structuredData(result.head).mainEntity.image;
  const imageUrl = new URL(image);
  assert.equal(decodeURIComponent(imageUrl.pathname), '/my portfolio&friends/portraits/عید محمد & "portrait".jpg');
  assert.equal(imageUrl.searchParams.get("crop"), "face");
  assert.ok(result.head.includes("?size=400&amp;crop=face"));
});

test("unverified social links and unsupported claims are not promoted into identity metadata", () => {
  const content = structuredClone(defaults);
  content.socials = [{ platform: "github", url: "https://example.com/unverified-person" }];
  content.profile.github = "https://example.com/unverified-person";
  const { head } = createSeo(content, site);
  const person = structuredData(head).mainEntity;
  assert.equal(person.sameAs, undefined);
  assert.equal(person.alumniOf, undefined);
  assert.equal(person.hasCredential, undefined);
  assert.equal(person.award, undefined);
  assert.doesNotMatch(head, /unverified-person|name="keywords"/u);
});

test("unsafe portrait URLs are omitted and invalid site origins are rejected", () => {
  for (const photo of ['javascript:alert(1)', 'data:image/svg+xml,<svg onload="alert(1)">', 'http://example.com/photo.jpg', 'https://user:secret@example.com/photo.jpg', 'java\nscript:alert(1)', '']) {
    const content = structuredClone(defaults);
    content.profile.photo = photo;
    const { head } = createSeo(content, site);
    assert.equal(structuredData(head).mainEntity.image, undefined);
    assert.doesNotMatch(head, /(?:og|twitter):image/u);
  }
  for (const invalid of ["/portfolio/", "http://example.com/", "javascript:alert(1)", "https://user:secret@example.com/"]) {
    assert.throws(() => createSeo(defaults, invalid), /absolute HTTPS site URL/u);
  }
});

test("a real external HTTPS portrait remains absolute", () => {
  const content = structuredClone(defaults);
  content.profile.photo = "https://images.example.com/portrait.jpg";
  assert.equal(structuredData(createSeo(content, site).head).mainEntity.image, content.profile.photo);
});
