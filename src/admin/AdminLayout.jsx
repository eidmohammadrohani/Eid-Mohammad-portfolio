import React from "react";
import { Icon } from "./ui.jsx";
import { navigation } from "./config.js";

export default function AdminLayout({
  children, tr, tab, changeTab, data, uiLang, session, logout,
  busy, ps, setUiLang, theme, setTheme, dirty, save, error, notice, load,
}) {
  const title = navigation.find((item) => item[0] === tab) || navigation[0];
  return (
    <div className="studio-shell">
      <aside className="studio-sidebar">
        <a
          className="studio-mark"
          href="/"
          target="_blank"
          rel="noopener noreferrer"
        >
          EK<span>.</span>
          <small>
            PORTFOLIO
            <br />
            STUDIO
          </small>
        </a>
        <div className="sidebar-caption">
          {tr("WORKSPACE", "د مدیریت برخه")}
        </div>
        <nav aria-label={tr("Dashboard navigation", "د داشبورډ مېنو")}>
          {navigation.map(([key, icon, en, pa]) => (
            <button
              key={key}
              onClick={() => changeTab(key)}
              className={tab === key ? "selected" : ""}
              aria-current={tab === key ? "page" : undefined}
            >
              <Icon name={icon} size={19} />
              <span>{tr(en, pa)}</span>
              {key === "projects" && data && (
                <small>{data.projects.length}</small>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-preview">
          <Icon name="eye" />
          <b>{tr("Ready for a look?", "خپل سایټ وګوره")}</b>
          <p>
            {tr(
              "See your portfolio as visitors do.",
              "پورټفولیو د لیدونکو په څېر وګوره.",
            )}
          </p>
          <a href="/" target="_blank" rel="noopener noreferrer">
            {tr("View portfolio", "پورټفولیو کتل")}
            <Icon name="arrow" size={15} />
          </a>
        </div>
        <div className="sidebar-account">
          <span className="avatar-initials">EK</span>
          <div>
            <b>{data?.words[uiLang]?.name || "Eid Mohammad"}</b>
            <small>{tr("Portfolio owner", "د پورټفولیو مالک")}</small>
          </div>
          {session.local && (
            <button
              title={tr("Sign out", "وتل")}
              aria-label={tr("Sign out", "وتل")}
              onClick={logout}
              disabled={busy}
            >
              <Icon name="logout" size={18} />
            </button>
          )}
        </div>
      </aside>
      <main className="studio-main">
        <header className="studio-topbar">
          <div className="studio-breadcrumb">
            {tr("My portfolio", "زما پورټفولیو")}
            <span>/</span>
            <b>{tr(title[2], title[3])}</b>
          </div>
          <div className="studio-top-actions">
            <button
              className="studio-icon-button language-button"
              onClick={() => setUiLang(ps ? "en" : "ps")}
            >
              {ps ? "EN" : "پښتو"}
            </button>
            <button
              className="studio-icon-button"
              aria-label={
                theme === "dark"
                  ? tr("Switch to day mode", "د ورځې بڼه")
                  : tr("Switch to night mode", "د شپې بڼه")
              }
              title={
                theme === "dark"
                  ? tr("Switch to day mode", "د ورځې بڼه")
                  : tr("Switch to night mode", "د شپې بڼه")
              }
              aria-pressed={theme === "dark"}
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            >
              <Icon name={theme === "light" ? "moon" : "sun"} size={19} />
            </button>
            <a
              className="studio-preview-link"
              href="/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="eye" size={17} />
              {tr("Preview", "کتنه")}
            </a>
            {session.local && (
              <button
                className="studio-icon-button mobile-signout"
                aria-label={tr("Sign out", "وتل")}
                onClick={logout}
                disabled={busy}
              >
                <Icon name="logout" size={17} />
              </button>
            )}
          </div>
        </header>
        <div className="studio-page">
          <div className="studio-page-heading">
            <div>
              <span className="studio-eyebrow">
                {tr("YOUR CREATIVE SPACE", "ستا د کارونو د تنظیم ځای")}
              </span>
              <h1>{tr(title[2], title[3])}</h1>
              <p>
                {tr(
                  "Keep your story current. Make room for what’s next.",
                  "خپل معلومات تازه وساته او راتلونکې پروژې ورزیاتې کړه.",
                )}
              </p>
            </div>
            <div className="studio-save">
              <span className={dirty ? "has-changes" : ""}>
                <i />
                {dirty
                  ? tr("Unsaved changes", "ناخوندي بدلونونه")
                  : tr("All changes saved", "بدلونونه خوندي دي")}
              </span>
              <button
                className="studio-button"
                onClick={save}
                disabled={busy || !dirty || !data}
              >
                <Icon name="save" size={17} />
                {busy
                  ? tr("Working…", "کار روان دی…")
                  : tr("Save changes", "خوندي کول")}
              </button>
            </div>
          </div>
          {error && (
            <div className="studio-message error" role="alert">
              {error}
            </div>
          )}
          {notice && (
            <div className="studio-message success" role="status">
              <Icon name="check" size={18} />
              {notice}
            </div>
          )}
          {!data ? (
            <div className="studio-card">
              <p>{tr("Loading your content…", "معلومات ترلاسه کېږي…")}</p>
              {!busy && (
                <button className="studio-button" onClick={load}>
                  {tr("Try again", "بیا هڅه")}
                </button>
              )}
            </div>
          ) : (
            <fieldset className="studio-editor" disabled={busy}>
              {children}
              <div className="studio-page-footer">
                <span>
                  EK STUDIO <i>·</i>{" "}
                  {tr(
                    "A little space for your next big idea.",
                    "ستا د راتلونکو کارونو لپاره یو منظم ځای.",
                  )}
                </span>
                {dirty && (
                  <button className="studio-text-button" onClick={save}>
                    {tr("Save your changes", "خپل بدلونونه خوندي کړه")}
                    <Icon name="arrow" size={15} />
                  </button>
                )}
              </div>
            </fieldset>
          )}
        </div>
      </main>
    </div>
  );
}
