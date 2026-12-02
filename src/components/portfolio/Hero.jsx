import React from "react";
import Glyph from "../Glyph.jsx";
import { sitePath } from "../../config/site.js";

export default function Hero({ t, profile, fullName, englishName, lang, socials, showAvailability }) {
  return (
    <>
      <section className="hero section-wrap" id="home">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="line-mark" />
            {t.eyebrow}
          </p>
          <h1>
            <span className="hero-greeting">{t.hello}</span>
            {t.name}
            <br />
            <span className="accent-name">{t.surname}</span>
          </h1>
          {lang === "ps" && <p className="hero-name-latin" lang="en" dir="ltr">{englishName}</p>}
          <h2>{t.hero}</h2>
          <p className="hero-intro">{t.intro}</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#work">
              {t.explore}
              <Glyph name="arrow" size={18} />
            </a>
            <a
              className="button button-outline"
              href={`mailto:${profile.email}`}
            >
              {t.contact}
              <Glyph name="mail" size={17} />
            </a>
          </div>
          <div className="hero-socials">
            {socials.slice(0, 5).map((s) => (
              <a
                href={s.url}
                key={s.id}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label || s.platform}
              >
                {s.platform === "github" ? (
                  <Glyph name="github" size={18} />
                ) : (
                  <span className="social-initial" aria-hidden="true">
                    {(s.label || s.platform).slice(0, 2)}
                  </span>
                )}
                <span>{s.label || s.platform}</span>
                <Glyph name="arrow" size={13} />
              </a>
            ))}
          </div>
        </div>
        <div className="hero-portrait">
          <div className="portrait-orbit" aria-hidden="true">
            <svg className="profile-border" viewBox="0 0 440 440" fill="none">
              <circle
                className="profile-border-track"
                cx="220"
                cy="220"
                r="211"
              />
              <circle
                className="profile-border-runner"
                cx="220"
                cy="220"
                r="211"
              />
              <circle
                className="profile-border-inner"
                cx="220"
                cy="220"
                r="197"
              />
            </svg>
          </div>
          <div className="portrait-frame">
            <img
              src={sitePath(profile.photo)}
              alt={fullName}
              width="1254"
              height="1254"
              fetchPriority="high"
            />
            <div className="portrait-shade" />
          </div>
          <span className="portrait-code" aria-hidden="true">
            <Glyph name="code" size={27} />
          </span>
          {showAvailability && (
            <div className="availability">
              <span className="status-dot" />
              {t.available}
            </div>
          )}
          <div className="portrait-location">
            <Glyph name="location" size={15} />
            {t.location}
          </div>
        </div>
      </section>
      <div className="hero-foot section-wrap" data-reveal="">
        <span>{t.learning}</span>
        <a href="#work">
          {t.scroll}
          <Glyph name="down" size={16} />
        </a>
      </div>
    </>
  );
}
