import React, {useEffect, useRef} from "react";
import Header from "./components/portfolio/Header.jsx";
import Hero from "./components/portfolio/Hero.jsx";
import Projects from "./components/portfolio/Projects.jsx";
import About from "./components/portfolio/About.jsx";
import Skills from "./components/portfolio/Skills.jsx";
import Contact from "./components/portfolio/Contact.jsx";
import Footer from "./components/portfolio/Footer.jsx";
import {usePortfolioContent} from "./hooks/usePortfolioContent.js";
import {usePortfolioPreferences} from "./hooks/usePortfolioPreferences.js";
import {useReveal} from "./hooks/useReveal.js";

export default function App() {
  const {content, loadError} = usePortfolioContent();
  const {lang, theme, setLanguage, setTheme} = usePortfolioPreferences(content.settings);
  const portfolioRoot = useRef(null);
  const t = content.words[lang];
  const fullName = `${t.name} ${t.surname}`.replace(/[.۔]$/, "");
  const englishName = `${content.words.en.name} ${content.words.en.surname}`.replace(/[.۔]$/, "");
  const projects = content.projects.filter((project) => project.visible !== false);
  const socials = content.socials.filter((social) => social.url);
  const {profile, settings} = content;

  useReveal(portfolioRoot, [content, lang]);
  useEffect(() => {
    document.title = `${englishName} — Web Developer Portfolio`;
  }, [englishName]);

  return (
    <div className="portfolio" ref={portfolioRoot}>
      <a className="skip-link" href="#main-content">{t.skipContent}</a>
      <Header t={t} fullName={fullName} lang={lang} theme={theme}
        onLanguageChange={setLanguage} onThemeChange={setTheme} />
      <main id="main-content">
        {loadError && <div className="load-warning" role="status">{t.loadWarning}</div>}
        <Hero t={t} profile={profile} fullName={fullName} englishName={englishName} lang={lang} socials={socials}
          showAvailability={settings.showAvailability} />
        <Projects t={t} projects={projects} lang={lang} />
        <About t={t} profile={profile} />
        <Skills t={t} profile={profile} />
        <Contact t={t} profile={profile} socials={socials} />
      </main>
      <Footer t={t} profile={profile} fullName={fullName} socials={socials}
        showAvailability={settings.showAvailability} />
    </div>
  );
}
