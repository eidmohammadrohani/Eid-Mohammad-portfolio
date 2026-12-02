import React from "react";
import Glyph from "../Glyph.jsx";

export default function About({ t, profile }) {
  return (
    <section className="about-section section-space" id="about">
      <div className="section-wrap about-layout">
        <div className="about-copy" data-reveal="">
          <span className="section-label">02 / {t.about}</span>
          <h2>{t.aboutTitle}</h2>
          <p>{t.aboutCopy}</p>
          <p>{t.aboutCopy2}</p>
          <a className="text-link" href={`mailto:${profile.email}`}>
            {t.contactEmail}
            <Glyph name="arrow" size={18} />
          </a>
        </div>
        <div
          className="timeline"
          data-reveal=""
          style={{ "--reveal-delay": "120ms" }}
        >
          <h3>{t.education}</h3>
          <div className="timeline-entry">
            <span className="timeline-icon">
              <Glyph name="graduation" />
            </span>
            <div>
              <h4>{t.university}</h4>
              <p>{t.degree}</p>
              <span>{t.semester}</span>
            </div>
          </div>
          <div className="timeline-entry">
            <span className="timeline-icon">
              <Glyph name="code" />
            </span>
            <div>
              <h4>{t.course}</h4>
              <p>{t.courseDetail}</p>
            </div>
          </div>
          <h3 className="experience-label">{t.experience}</h3>
          <div className="timeline-entry">
            <span className="timeline-icon">
              <Glyph name="briefcase" />
            </span>
            <div>
              <h4>{t.experienceTitle}</h4>
              <p>{t.experienceDetail}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
