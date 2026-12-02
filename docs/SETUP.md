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
VITE_STATIC_SITE=true
```

Only `dist/client` is uploaded. The public address for this repository is [the portfolio on GitHub Pages](https://eidmohammadrohani.github.io/Eid-Mohammad-portfolio/).

GitHub Pages displays the bundled `src/defaults.json` and public images. The static build skips content API requests and hides dashboard links. Pages does not run the Worker or provide `/api`, `/media` uploads, or dashboard editing. Local `.data/` saves and private `.env` files are not included.

To update the public version:

1. Edit `src/defaults.json`. The `words.en` and `words.ps` sections contain English and Pashto text; `profile`, `projects`, `socials`, and `settings` contain the other public data.
2. Put images intended for visitors in `public/` and set their paths in the content. For example, `public/my-project.jpg` uses `/my-project.jpg`. Uploaded local `/media/…` images need public copies and new paths before they can appear on Pages.
3. Run the tests and build, then commit and push the source changes to `main`.
4. Check the deployment workflow in GitHub Actions for its result and published URL.

A local dashboard backup can help transfer text into `src/defaults.json`, but review it before committing: every value in this file and every image in `public/` is public. Rebuilding does not automatically publish your local saved content.

## Optional build settings

`.env.example` documents the supported public Vite settings. For local overrides, copy it to `.env.local`, not `.env`; the local dashboard creates the authentication `.env` itself. Restart the dev server after changing Vite settings. The Pages workflow sets its values directly and does not need an environment file.

- `VITE_BASE_PATH=/` is the default for local/server use. Use `/Eid-Mohammad-portfolio/` for this repository's Pages path.
- `VITE_STATIC_SITE=false` keeps server-backed content loading and the dashboard. Set it to `true` for a static-only public build.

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
- د `.data/` فولډر او `.env` فایل شخصي بیک‌اپ وساته. دا فایلونه په GitHub کې مه خپروه.
