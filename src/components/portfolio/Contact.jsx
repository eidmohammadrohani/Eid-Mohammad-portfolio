import React from "react";
import Glyph from "../Glyph.jsx";

export default function Contact({ t, profile, socials }) {
  return (
    <section className="contact-section section-wrap" id="contact">
      <div className="contact-panel" data-reveal="">
        <div className="contact-lead">
          <span className="section-label">04 / {t.contact}</span>
          <h2>{t.contactTitle}</h2>
          <p>{t.contactSub}</p>
          <a
            className="button button-light"
            href={`https://wa.me/${profile.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Glyph name="chat" size={19} />
            {t.whatsapp}
            <Glyph name="arrow" size={19} />
          </a>
        </div>
        <div className="contact-links">
          <a href={`mailto:${profile.email}`}>
            <span className="contact-icon">
              <Glyph name="mail" />
            </span>
            <span>
              <small>{t.email}</small>
              <b dir="ltr">{profile.email}</b>
            </span>
            <Glyph name="arrow" size={18} />
          </a>
          <a href={`tel:${profile.phone}`}>
            <span className="contact-icon">
              <Glyph name="phone" />
            </span>
            <span>
              <small>{t.call}</small>
              <b dir="ltr">{profile.phone}</b>
            </span>
            <Glyph name="arrow" size={18} />
          </a>
          {socials.length > 0 && (
            <div className="contact-socials">
              <small>{t.socialTitle}</small>
              <div>
                {socials.map((s) => (
                  <a
                    href={s.url}
                    key={s.id}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {s.label || s.platform}
                    <Glyph name="arrow" size={14} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
