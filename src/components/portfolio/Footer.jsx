import React from "react";
import Glyph from "../Glyph.jsx";
import { isStaticSite, sitePath } from "../../config/site.js";

export default function Footer({ t, profile, fullName, socials, showAvailability }) {
  return (
    <footer className="site-footer">
      <div className="footer-inner section-wrap">
        <div className="footer-main" data-reveal="">
          <div className="footer-identity">
            <a className="footer-brand" href="#home" aria-label={fullName}>
              <span className="brand-mark">
                EK<span>·</span>
              </span>
              <span className="footer-name">{fullName}</span>
            </a>
            <p className="footer-tagline">{t.hero}</p>
            <span className="footer-location">
              <Glyph name="location" size={15} />
              {t.location}
            </span>
          </div>
          <div className="footer-navigation">
            <h2 className="footer-heading">{t.footerExplore}</h2>
            <nav aria-label={t.footerNavigation}>
              {["home", "work", "about", "skills"].map((key) => (
                <a href={`#${key}`} key={key}>
                  {t[key]}
                  <Glyph name="arrow" size={13} />
                </a>
              ))}
            </nav>
          </div>
          <div className="footer-contact">
            <h2 className="footer-heading">{t.contact}</h2>
            <a
              className="footer-contact-link"
              href={`mailto:${profile.email}`}
            >
              <Glyph name="mail" size={17} />
              <span dir="ltr">{profile.email}</span>
            </a>
            <a className="footer-contact-link" href={`tel:${profile.phone}`}>
              <Glyph name="phone" size={16} />
              <span dir="ltr">{profile.phone}</span>
            </a>
            {showAvailability && (
              <span className="footer-availability">
                <span className="status-dot" />
                {t.available}
              </span>
            )}
          </div>
        </div>
        {socials.length > 0 && (
          <div className="footer-connect">
            <h2 className="footer-heading">{t.footerConnect}</h2>
            <div className="footer-socials">
              {socials.map((s) => (
                <a
                  href={s.url}
                  key={s.id}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Glyph
                    name={s.platform === "website" ? "globe" : s.platform}
                    size={17}
                  />
                  <span>{s.label || s.platform}</span>
                  <Glyph name="arrow" size={13} />
                </a>
              ))}
            </div>
          </div>
        )}
        <div className="footer-bottom">
          <p className="footer-copyright" suppressHydrationWarning>
            © {new Date().getFullYear()} {fullName}
          </p>
          <p className="footer-note">{t.footer}</p>
          <div className="footer-utilities">
            {!isStaticSite && (
              <a href={sitePath("/admin")}>
                <Glyph name="tools" size={15} />
                {t.dashboard}
              </a>
            )}
            <a href="#home">
              {t.top}
              <Glyph name="down" size={14} className="up-arrow" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
