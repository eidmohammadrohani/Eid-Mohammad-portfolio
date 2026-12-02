import React from "react";
import Glyph from "../Glyph.jsx";
import { isStaticSite, sitePath } from "../../config/site.js";
import { SECTION_IDS, useMobileMenu, useActiveSection } from "../../hooks/useNavigation.js";

export default function Header({ t, fullName, lang, theme, onLanguageChange, onThemeChange }) {
  const ps = lang === "ps";
  const { menu, setMenu, menuButton } = useMobileMenu();
  const { activeSection, scrolled } = useActiveSection();
  function switchLanguage() {
    onLanguageChange(ps ? "en" : "ps");
    setMenu(false);
  }
  const switchTheme = () => onThemeChange(theme === "dark" ? "light" : "dark");
  return (
    <>
      <header className={`site-header${scrolled ? " has-scrolled" : ""}`}>
        <div className="header-inner">
          <a className="site-brand" href="#home" aria-label={fullName}>
            <span className="brand-mark">
              EK<span>·</span>
            </span>
            <span className="brand-name">
              {t.name}
              <br />
              <b>{t.surname.replace(/[.۔]$/, "")}</b>
            </span>
          </a>
          <nav
            className={`site-nav${menu ? " is-open" : ""}`}
            aria-label={t.mainNavigation}
            id="main-navigation"
          >
            {SECTION_IDS.map((key) => (
              <a
                key={key}
                href={`#${key}`}
                className={activeSection === key ? "is-active" : ""}
                aria-current={activeSection === key ? "location" : undefined}
                onClick={() => setMenu(false)}
              >
                {t[key]}
              </a>
            ))}
          </nav>
          <div className="site-actions">
            <button
              className="icon-button theme-button"
              onClick={switchTheme}
              aria-label={theme === "dark" ? t.themeLight : t.themeDark}
              aria-pressed={theme === "dark"}
              title={theme === "dark" ? t.themeLight : t.themeDark}
            >
              <Glyph name={theme === "dark" ? "sun" : "moon"} size={18} />
            </button>
            <button
              className="language-button"
              onClick={switchLanguage}
              lang={ps ? "en" : "ps"}
              aria-label={ps ? "Switch to English" : "پښتو ته بدلول"}
            >
              {ps ? "EN" : "پښتو"}
            </button>
            {!isStaticSite && (
              <a className="dashboard-link" href={sitePath("/admin")}>
                <Glyph name="tools" size={16} />
                <span>{t.dashboard}</span>
              </a>
            )}
            <button
              ref={menuButton}
              className="icon-button mobile-menu"
              aria-label={menu ? t.closeMenu : t.menu}
              aria-expanded={menu}
              aria-controls="main-navigation"
              onClick={() => setMenu(!menu)}
            >
              <Glyph name={menu ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>
      {menu && (
        <button
          className="menu-backdrop"
          tabIndex={-1}
          aria-label={t.closeMenu}
          onClick={() => setMenu(false)}
        />
      )}
    </>
  );
}
