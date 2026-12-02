const compactText = (value) =>
  typeof value === "string" ? value.replace(/\s+/gu, " ").trim() : "";

const fullName = (words = {}) =>
  compactText([words.name, words.surname].filter(Boolean).join(" "))
    .replace(/[.۔]+$/u, "")
    .trim();

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/gu, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);

// JSON-LD is script text, not an HTML attribute: entity escaping would corrupt it.
// Escaping '<' also prevents a content value from closing the script element.
const scriptJson = (value) =>
  JSON.stringify(value).replace(/[<>&\u2028\u2029]/gu, (character) =>
    `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );

function canonicalUrl(siteUrl) {
  let url;
  try {
    url = new URL(siteUrl);
  } catch {
    throw new TypeError("SEO requires an absolute HTTPS site URL.");
  }
  if (url.protocol !== "https:" || url.username || url.password) {
    throw new TypeError("SEO requires an absolute HTTPS site URL without credentials.");
  }
  url.search = "";
  url.hash = "";
  if (!url.pathname.endsWith("/")) url.pathname += "/";
  return url.href;
}

function portraitUrl(photo, siteUrl) {
  const path = typeof photo === "string" ? photo.trim() : "";
  if (!path || /[\u0000-\u001f\u007f\\]/u.test(path)) return null;
  try {
    // App-owned /paths use Vite's site base, including a GitHub Pages subpath.
    const relative = path.startsWith("/") && !path.startsWith("//")
      ? path.slice(1)
      : path;
    const url = new URL(relative, siteUrl);
    return url.protocol === "https:" && !url.username && !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}

/** Generate metadata from the same public content that visitors can read. */
export function createSeo(content, siteUrl) {
  const url = canonicalUrl(siteUrl);
  const name = fullName(content.words.en);
  const alternateName = fullName(content.words.ps);
  const intro = compactText(content.words.en.intro);
  const title = `${name} — Web Developer Portfolio`;
  const description = intro ? `${name} — ${intro}` : title;
  const image = portraitUrl(content.profile.photo, url);
  const person = {
    "@type": "Person",
    "@id": `${url}#person`,
    name,
    ...(alternateName ? { alternateName } : {}),
    url,
    description,
    ...(image ? { image } : {}),
  };
  const profile = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url,
    name: title,
    description,
    mainEntity: person,
  };
  const meta = (attribute, key, value) =>
    `<meta ${attribute}="${key}" content="${escapeHtml(value)}">`;
  const head = [
    `<title>${escapeHtml(title)}</title>`,
    meta("name", "description", description),
    meta("name", "author", name),
    meta("name", "robots", "index, follow"),
    `<link rel="canonical" href="${escapeHtml(url)}">`,
    meta("property", "og:type", "profile"),
    meta("property", "og:title", title),
    meta("property", "og:description", description),
    meta("property", "og:url", url),
    meta("property", "og:site_name", name),
    meta("name", "twitter:card", "summary"),
    meta("name", "twitter:title", title),
    meta("name", "twitter:description", description),
    ...(image ? [
      meta("property", "og:image", image),
      meta("property", "og:image:alt", name),
      meta("name", "twitter:image", image),
      meta("name", "twitter:image:alt", name),
    ] : []),
    `<script type="application/ld+json">${scriptJson(profile)}</script>`,
  ].join("\n");
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    `  <url><loc>${escapeHtml(url)}</loc></url>`,
    "</urlset>",
    "",
  ].join("\n");

  return { head, sitemap, title, url };
}
