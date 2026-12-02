# Eid Mohammad Kharoti — Portfolio & Dashboard

A bilingual React portfolio with a private dashboard when running with its server. Edit your profile, biography, education, skills, social accounts and projects without changing the source code. English and Pashto, RTL layouts, light and dark themes, and local fonts are included.

The repository also builds a public, static portfolio for GitHub Pages. Pages displays `src/defaults.json`; it does not run the dashboard or load local saved data. See [Setup and publishing](docs/SETUP.md) for both modes and backup instructions.

## Run in VS Code

Install Node.js 22 or newer, open this folder in VS Code, and run:

```sh
npm install
npm run dev
```

Open the Local URL printed in the terminal, normally **http://localhost:5173**. Keep the development server running while you use the website.

If Windows PowerShell blocks `npm.ps1`, use these equivalent commands:

```powershell
npm.cmd install
npm.cmd run dev
```

## Open your dashboard

Visit **http://localhost:5173/admin**, or select **Dashboard / داشبورډ** on your portfolio. On the first visit, choose your own admin password with at least 12 characters. Subsequent visits use that password to sign in. You can also configure a password from the terminal with `npm run setup` before starting the server.

The local server stores a salted password hash and session secret in `.env`; it does not store your plain password. First-time setup is available only through localhost. The local adapter is intended for development on your own computer.

## Manage your content

- **Profile:** portrait, email, phone and WhatsApp.
- **About and education:** English and Pashto names, biography, experience, education and section text.
- **Projects:** add, edit, reorder and remove projects; update descriptions in both languages, upload a cover image, and add live and source-code links. Choose a status and whether the project is visible or featured.
- **Skills:** update your frontend, backend and workflow tools.
- **Social accounts:** edit the known GitHub link and add your own Facebook, Instagram, LinkedIn, X, Telegram or YouTube URLs. Empty placeholders are hidden from visitors.
- **Settings:** choose the default language, default theme and availability indicator.

Save your changes to update the portfolio. A stale edit is rejected if another tab saves first, so reload the saved content before retrying.

The bundled content reflects the visible public portfolio at publication. Add real project screenshots and links as the projects become ready. Existing personal details are editable in the local dashboard; see the GitHub Pages instructions below to publish later content changes.

## Customize the code

For everyday text, image, project and contact changes on the local/server version, use `/admin`. The dashboard saves your content separately from the page components. For the public GitHub Pages version, edit `src/defaults.json` and commit the changes.

- **Initial content and translations:** `src/defaults.json` contains `profile`, `projects`, `socials`, `settings`, and the English/Pashto text under `words.en` and `words.ps`. These are starter values and fallbacks. Existing dashboard saves take priority, so edit current saved content in the dashboard.
- **Page layout:** `src/App.jsx` assembles the public sections. Each section has its own file in `src/components/portfolio/`; for example, change the introduction markup in `Hero.jsx`, contact markup in `Contact.jsx`, or project cards in `ProjectCard.jsx`.
- **Appearance:** `src/styles/base.css` contains fonts and light/dark theme variables. Section styles live in matching files such as `hero.css` and `projects.css`. Mobile rules are in `responsive.css`, Pashto direction rules in `rtl.css`, and animations in `motion.css`. `src/style.css` imports them in the required order. Dashboard styles are in `src/admin.css`.
- **Public page behavior:** `src/hooks/` handles saved content, language/theme preferences, navigation, and reveal animations. Small shared helpers live in `src/utils/`.
- **Dashboard:** `src/Admin.jsx` selects the active editor panel. Change the corresponding `src/admin/*Panel.jsx` file for a dashboard section, `ProjectEditor.jsx` for one project's fields, `AdminLayout.jsx` for the dashboard shell, or `AuthScreen.jsx` for sign-in. `useAdmin.js` owns dashboard state and API actions; `config.js` contains navigation and field labels; `ui.jsx` contains reusable form controls and icons.
- **Saved-content compatibility:** `src/content.js` normalizes saved records and fills missing fields. Keep compatibility here when adding content fields, and update the API validation in `server/worker.js` if the data contract changes.

`src/main.jsx` is the small application entry point. The server version opens the public portfolio at `/` and loads the dashboard code and its stylesheet on demand at `/admin` through React `lazy` and `Suspense`. Static builds hide dashboard links and use the bundled public content without API requests.

## د بدلونونو لنډ لارښود

- د نوم، انځور، اړیکو، زده کړو، مهارتونو او پروژو د بدلولو لپاره `/admin` خلاص کړه، اړونده برخه وټاکه او په پای کې **خوندي کول** کېکاږه.
- د عامې پاڼې هره برخه په `src/components/portfolio/` کې جلا کمپوننټ لري. د بېلګې په توګه، لومړۍ برخه په `Hero.jsx` او د پروژې کارت په `ProjectCard.jsx` کې بدلولای شې. د برخو ترتیب په `src/App.jsx` کې دی.
- د رنګونو او فونټونو لپاره `src/styles/base.css`، د موبایل بڼې لپاره `responsive.css` او د پښتو ښي‌نه‌کیڼ بڼې لپاره `rtl.css` وګوره. د هرې برخې خپل CSS فایل هم شته.
- لومړني متنونه او ژباړې په `src/defaults.json` کې دي؛ پښتو متنونه په `words.ps` او انګلیسي په `words.en` کې دي. که معلومات دې مخکې له داشبورډه خوندي کړي وي، هماغه معلومات بیا په داشبورډ کې بدل کړه.
- د داشبورډ د هرې برخې کمپوننټونه په `src/admin/` کې دي. د خپلو خوندي معلوماتو او انځورونو لپاره د `.data/` فولډر او د ننوتلو د تنظیماتو لپاره د `.env` فایل شخصي بیک‌اپ وساته.
- په GitHub Pages کې یوازې عامه پورتفولیو خپرېږي. د هغې معلومات په `src/defaults.json` کې بدل کړه او GitHub ته یې واستوه؛ د خپل کمپیوټر داشبورډ، `.data/` او پورته شوي انځورونه هلته په خپله نه خپرېږي.

## Your saved data

Content and uploaded images are saved in `.data/`. Keep a backup of this folder and your private `.env` file. Local changes remain on this computer and are separate from any hosted copy. Do not publish `.env`, `.data/` or `node_modules/` in a shared source archive.

The fonts are bundled in `public/fonts/`, including their open font licenses, so typography does not depend on Google Fonts being reachable.

## Build and checks

```sh
npm test
npm run build
npm start
```

On PowerShell, use `npm.cmd test`, `npm.cmd run build`, and `npm.cmd start` if needed. The tests cover content normalization, portfolio preferences and search, API validation, local authentication, uploads, and conflicting saves. Run the tests and production build after source changes.

The production preview runs at **http://localhost:3001** and includes `/admin`. The build creates the client in `dist/client` and a Cloudflare Worker bundle in `dist/server/index.js`. A static-only host cannot provide the dashboard API.

For hosted deployment, the Worker expects an R2 `BUCKET` binding. Hosted dashboard authorization uses the authenticated Sites identity for the owner account `eidmohammadrohani@gmail.com`. Local password authentication and hosted identity authentication are separate.

## GitHub Pages

[The deployment workflow](.github/workflows/deploy-pages.yml) runs on pushes to `main` and can also be started manually in GitHub Actions. It uses Node.js 22, installs the lockfile dependencies, runs the tests, and builds with `VITE_BASE_PATH=/Eid-Mohammad-portfolio/`, `VITE_STATIC_SITE=true`, and `VITE_SITE_URL=https://eidmohammadrohani.github.io/Eid-Mohammad-portfolio/`. It publishes only `dist/client` to the repository's GitHub Pages environment.

Set **Settings → Pages → Source** to **GitHub Actions** in the repository. The public site address is [eidmohammadrohani.github.io/Eid-Mohammad-portfolio/](https://eidmohammadrohani.github.io/Eid-Mohammad-portfolio/).

Pages serves the public content from `src/defaults.json` and files in `public/`. Dashboard saves, `.data/` uploads, the authentication `.env`, the API, and `dist/server` are separate from this deployment. To publish a local edit, put the intended public content in `src/defaults.json`, copy any intended public images into `public/`, update their paths, then commit and push those source files to `main`. Saving in the dashboard alone does not update GitHub Pages. Keep private backups outside Git.

The optional [.env.example](.env.example) documents the public Vite settings. For local overrides, copy it to `.env.local`; the dashboard creates its own private `.env` during first-time setup. Every `VITE_*` setting is public browser configuration and must not contain a password or secret.

## Google Search

Static builds include readable portfolio HTML and the English and Pashto name. With `VITE_SITE_URL` set, the build adds canonical metadata, `ProfilePage`/`Person` structured data, and [the public sitemap](https://eidmohammadrohani.github.io/Eid-Mohammad-portfolio/sitemap.xml). Update public names and biography in `src/defaults.json`; the build uses the same content for the page and metadata.

For optional Google Search Console verification, sitemap submission and URL inspection, follow [the search setup steps](docs/SETUP.md#google-search-and-name-discoverability). Verification needs the tag supplied by your Google account; the project does not verify ownership or submit indexing requests automatically. Search appearance and ranking are not immediate or guaranteed. See [Google's indexing guidance](https://developers.google.com/search/help/crawling-index-faq).

## Project structure

```text
src/
  main.jsx                      Entry point; lazy dashboard loading
  entry-server.jsx              Static portfolio HTML rendering
  App.jsx                       Public page composition
  Admin.jsx                     Dashboard panel selection
  content.js                    Saved-content normalization
  defaults.json                 Initial content and translations
  config/site.js                Static/server mode and deployment base path
  style.css                     Ordered public stylesheet imports
  admin.css                     Dashboard styles
  components/
    Glyph.jsx                   Shared public SVG icons
    portfolio/
      Header.jsx                Navigation, language and theme controls
      Hero.jsx                  Introduction and portrait
      Projects.jsx              Project filters, search and collection
      ProjectCard.jsx           One project and its details
      About.jsx                 Biography and education
      Skills.jsx                Technical skills
      Contact.jsx               Contact details and social accounts
      Footer.jsx                Footer links and credits
  hooks/
    usePortfolioContent.js      Fetching and refreshing saved content
    usePortfolioPreferences.js  Language and theme preferences
    useNavigation.js            Active section and mobile menu
    useReveal.js                Reveal animations
  utils/
    browser.js                  Media-query compatibility
    preferences.js              Browser preference validation/storage
    projects.js                 Project search and category filtering
    paths.js                    Paths for local and GitHub Pages assets
  styles/
    base.css                    Fonts, theme variables and shared defaults
    layout.css                  Shared public layout
    hero.css                    Introduction
    projects.css                Project collection and cards
    about.css                   Biography and education
    skills.css                  Skills
    contact.css                 Contact panel and social links
    rtl.css                     Right-to-left layout
    responsive.css              Mobile and tablet layout
    navigation.css              Header, mobile menu and footer
    motion.css                  Animations and reduced-motion rules
  admin/
    useAdmin.js                 Dashboard state and API actions
    config.js                   Navigation, platforms and field labels
    ui.jsx                      Shared fields, toggles and icons
    AuthScreen.jsx              Loading, setup and sign-in screens
    AdminLayout.jsx             Sidebar, toolbar and save controls
    OverviewPanel.jsx           Dashboard overview
    ProfilePanel.jsx            Portrait and contact editor
    StoryPanel.jsx              Bilingual biography and education editor
    ProjectsPanel.jsx           Project search and collection editor
    ProjectEditor.jsx           Individual project editor
    SkillsPanel.jsx             Skills editor
    SocialsPanel.jsx            Social account editor
    SettingsPanel.jsx           Preferences and content backup controls
public/
  eid-kharoti.jpg                Initial portrait
  fonts/                        Bundled fonts and licenses
server/worker.js                Content and image API
scripts/
  dev.mjs                       Starts the frontend and local API together
  local-server.mjs              Local storage and password authentication
  setup.mjs                     Local password setup
  build.mjs                     Client and Worker build
  static-page.mjs               Static HTML and search metadata generation
  seo.mjs                       Canonical metadata, JSON-LD and sitemap
tests/
  content.test.mjs              Content compatibility and normalization
  portfolio.test.mjs            Preferences and project filtering
  server.test.mjs               Worker API checks
  local-server.test.mjs         Local API and authentication checks
```
