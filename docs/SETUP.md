# Setup and publishing

This React/Vite project has two supported modes: a portfolio with its dashboard and API on your own computer or compatible server, and a public static portfolio on GitHub Pages.

## Run the portfolio and dashboard locally

Install Node.js 22 or newer, open the project folder, and run:

```sh
npm ci
npm run dev
```

Open the address printed in the terminal, normally `http://localhost:5173`. On Windows PowerShell, use `npm.cmd` instead of `npm` if script execution is blocked.

Visit `http://localhost:5173/admin`. On first use, choose a password with 12–200 characters. You can also run `npm run setup` before starting the server. Setup creates the private `.env` containing a salted password hash and session secret. Keep this file private. The first-time setup runs through localhost.

Use the dashboard to edit your profile, bilingual text, education, skills, projects and social accounts. Save the changes to update the local portfolio. The dashboard saves content and uploaded images in `.data/`; it does not rewrite `src/defaults.json`.

For a local production preview, run:

```sh
npm test
npm run build
npm start
```

Open `http://localhost:3001`. This uses the local API and dashboard as well as the production client. The build outputs are `dist/client` for browser files and `dist/server/index.js` for the Cloudflare Worker. Do not use a static-only server when testing dashboard features.

## Publish the public portfolio on GitHub Pages

The workflow in `.github/workflows/deploy-pages.yml` deploys the public portfolio after pushes to `main`. In the repository's **Settings → Pages**, select **GitHub Actions** as the source. You can also start the workflow manually from its Actions page.

The workflow installs dependencies with `npm ci`, runs `npm test`, and builds with:

```text
VITE_BASE_PATH=/Eid-Mohammad-portfolio/
VITE_SITE_URL=https://eidmohammadrohani.github.io/Eid-Mohammad-portfolio/
VITE_STATIC_SITE=true
```

Only `dist/client` is uploaded. The public address for this repository is [the portfolio on GitHub Pages](https://eidmohammadrohani.github.io/Eid-Mohammad-portfolio/).

GitHub Pages displays the bundled `src/defaults.json` and public images. The static build skips content API requests and hides dashboard links. Pages does not run the Worker or provide `/api`, `/media` uploads, or dashboard editing. Local `.data/` saves and private `.env` files are not included.

To update the public version:

1. Edit `src/defaults.json`. The `words.en` and `words.ps` sections contain English and Pashto text; `profile`, `projects`, `socials`, and `settings` contain the other public data.
2. Put images intended for visitors in `public/` and set their paths in the content. For example, `public/my-project.jpg` uses `/my-project.jpg`. Uploaded local `/media/…` images need public copies and new paths before they can appear on Pages.
3. Run the tests and build, then commit and push the source changes to `main`.
4. Check the deployment workflow in GitHub Actions for its result and published URL.

A local dashboard backup can help transfer text into `src/defaults.json`, but review it before committing: every value in this file and every image in `public/` is public. Saving in the dashboard does not update GitHub or GitHub Pages. Publish the intended content and image files through the commit/push workflow above; rebuilding alone does not transfer `.data/` saves.

## Google Search and name discoverability

The static build renders the public portfolio into HTML before deployment. Search metadata uses the English name, Pashto alternate name, introduction and portrait from `src/defaults.json`. The page also shows the English name alongside the Pashto introduction. Keep both names accurate and consistent when updating public content.

The relevant files are:

- `src/entry-server.jsx` renders the public page; `src/main.jsx` hydrates it for browser interactions.
- `scripts/static-page.mjs` inserts the rendered HTML into the static build.
- `scripts/seo.mjs` creates the title, description, canonical URL, social preview metadata, `ProfilePage`/`Person` JSON-LD and sitemap.
- `VITE_SITE_URL` sets the canonical public address. The Pages workflow sets it to this repository's full HTTPS URL, including `/Eid-Mohammad-portfolio/`. Change it if the published address changes.

After deploying a static build with `VITE_SITE_URL` set, the generated sitemap is available at [https://eidmohammadrohani.github.io/Eid-Mohammad-portfolio/sitemap.xml](https://eidmohammadrohani.github.io/Eid-Mohammad-portfolio/sitemap.xml). It lists the public portfolio URL. Edit the source content or build settings, rather than generated files in `dist/`.

You can optionally use Google Search Console to monitor the site and request indexing:

1. Open [Google Search Console](https://search.google.com/search-console/) and add a **URL-prefix** property for `https://eidmohammadrohani.github.io/Eid-Mohammad-portfolio/`, including the final slash. This scopes the property to the project path. See [Google's property instructions](https://support.google.com/webmasters/answer/34592?hl=en).
2. Select **HTML tag** verification. Copy the complete `google-site-verification` meta tag supplied by your account into the `<head>` of the project's root `index.html`. Commit, push, wait for the Pages deployment, then select **Verify** in Search Console. Keep the tag after verification. The account-specific tag is not included in this project. See [Google's verification instructions](https://support.google.com/webmasters/answer/9008080?hl=en).
3. In **Sitemaps**, submit the full sitemap URL above. Publishing a sitemap does not submit it to your Search Console account automatically. See [Google's sitemap instructions](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).
4. In **URL inspection**, inspect the portfolio's full URL, use **Test live URL** to check access, then **Request indexing** if available. See [Google's URL inspection instructions](https://support.google.com/webmasters/answer/9012289/).

These are account steps for the owner to complete; this repository does not establish that ownership has been verified, a sitemap submitted, or a page indexed. Crawling, indexing and appearing for a name search take time, and neither an indexing request nor a sitemap guarantees inclusion or ranking. See [Google's indexing FAQ](https://developers.google.com/search/help/crawling-index-faq).

A `robots.txt` file is not needed to enable crawling. Google reads it at the host root, `https://eidmohammadrohani.github.io/robots.txt`. A file added to this project would live under `/Eid-Mohammad-portfolio/robots.txt` and cannot control the host-root rules, so this project does not add one. See [Google's robots.txt location rules](https://developers.google.com/crawling/docs/robots-txt/create-robots-txt).

## Optional build settings

`.env.example` documents the supported public Vite settings. For local overrides, copy it to `.env.local`, not `.env`; the local dashboard creates the authentication `.env` itself. Restart the dev server after changing Vite settings. The Pages workflow sets its values directly and does not need an environment file.

- `VITE_BASE_PATH=/` is the default for local/server use. Use `/Eid-Mohammad-portfolio/` for this repository's Pages path.
- `VITE_STATIC_SITE=false` keeps server-backed content loading and the dashboard. Set it to `true` for a static-only public build.
- `VITE_SITE_URL` is the full HTTPS public address used for canonical metadata and sitemap generation in static builds. For this deployment, use `https://eidmohammadrohani.github.io/Eid-Mohammad-portfolio/`.

Vite embeds `VITE_*` values in browser code. Use them only for public build configuration. Keep passwords, session secrets and storage credentials outside these variables.

## Keep and restore a private backup

Stop the local server before copying its data. Back up `.data/` and `.env` together to a private location. The dashboard's **Settings → Download backup** exports the content JSON; uploaded images still need a separate `.data/` backup.

To restore the full local state, stop the server, restore the private `.data/` folder and `.env` file into the project root, and run `npm run dev`. To import a content JSON backup, use **Settings → Import backup** in the dashboard and save the changes. Keep the corresponding uploaded images available if the content references `/media/…` paths.

Git ignores `.data/`, `.env`, other `.env.*` files, dependencies, build output and logs. `.env.example` is the intentionally public exception. A source checkout or GitHub Pages deployment does not replace these private backups.

## Host the full dashboard

The full hosted version needs a compatible Cloudflare Worker deployment, an R2 `BUCKET` binding and the existing Sites identity authorization. GitHub Pages cannot supply these server features. Local password authentication is separate from hosted identity authentication.

## د پښتو لنډ لارښود

- د خپل کمپیوټر پورتفولیو لپاره `npm.cmd ci` او بیا `npm.cmd run dev` وچلوه؛ داشبورډ په `/admin` کې خلاصېږي.
- د GitHub Pages عامه معلومات په `src/defaults.json` کې بدل کړه او هغه انځورونه چې خپروې په `public/` کې واچوه.
- په GitHub Pages کې داشبورډ او د خپل کمپیوټر خوندي معلومات نه چلېږي. د داشبورډ بدلونونه په خپله GitHub ته نه استول کېږي.
- د عامې پاڼې د تازه کولو لپاره ټاکلي معلومات `src/defaults.json` ته او خپرېدونکي انځورونه `public/` ته یوسه؛ بیا یې commit او push کړه. یوازې د داشبورډ **خوندي کول** عامه پاڼه نه بدلوي.
- په ګوګل کې د نوم د موندلو لپاره پاڼه د لټون اړوند معلومات او sitemap جوړوي. د Google Search Console تایید ستا د حساب ځانګړي ټګ ته اړتیا لري؛ پورته مرحلې تعقیب کړه. په ګوګل کې سمدستي ښکاره کېدل یا لومړی مقام تضمین نه دی.
- د `.data/` فولډر او `.env` فایل شخصي بیک‌اپ وساته. دا فایلونه په GitHub کې مه خپروه.
