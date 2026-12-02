import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build, loadEnv } from "vite";
import { createSeo } from "./seo.mjs";

/** Publish real page HTML so crawlers do not need JavaScript to read the profile. */
export async function prerenderStaticPage() {
  const env = loadEnv("production", process.cwd(), "VITE_");
  if (env.VITE_STATIC_SITE !== "true") return;

  const renderDirectory = ".openai/local/prerender";
  await build({
    build: { ssr: "src/entry-server.jsx", outDir: renderDirectory, emptyOutDir: true },
    logLevel: "warn",
  });
  const entry = pathToFileURL(path.resolve(renderDirectory, "entry-server.js"));
  const { render } = await import(entry.href);
  const content = JSON.parse(fs.readFileSync("src/defaults.json", "utf8"));
  const file = "dist/client/index.html";
  let html = fs.readFileSync(file, "utf8");
  const outlet = '<div id="root"></div>';
  if (!html.includes(outlet)) throw new Error("Missing public page render outlet.");

  const lang = content.settings.defaultLanguage === "en" ? "en" : "ps";
  const theme = content.settings.defaultTheme === "dark" ? "dark" : "light";
  html = html.replace(/<html\b[^>]*>/i,
    `<html lang="${lang}" dir="${lang === "ps" ? "rtl" : "ltr"}" data-theme="${theme}">`);
  html = html.replace(outlet, `<div id="root" data-prerendered="true">${render()}</div>`);

  if (env.VITE_SITE_URL) {
    const seo = createSeo(content, env.VITE_SITE_URL);
    html = html
      .replace(/\s*<title>[\s\S]*?<\/title>/i, "")
      .replace(/\s*<meta\s+name=["']description["'][^>]*>/i, "")
      .replace("</head>", `${seo.head}\n  </head>`);
    fs.writeFileSync("dist/client/sitemap.xml", seo.sitemap);
  }
  fs.writeFileSync(file, html);
  console.log("Pre-rendered the public portfolio and its search metadata.");
}
