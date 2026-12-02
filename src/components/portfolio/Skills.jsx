import React from "react";
import Glyph from "../Glyph.jsx";

export default function Skills({ t, profile }) {
  return (
    <section
      className="skills-section section-wrap section-space"
      id="skills"
    >
      <div className="section-heading" data-reveal="">
        <div>
          <span className="section-label">03 / {t.skills}</span>
          <h2>{t.skillsTitle}</h2>
        </div>
        <p>{t.skillsCopy}</p>
      </div>
      <div className="skill-grid">
        {[
          [t.frontend, "code", profile.frontend],
          [t.backend, "database", profile.backend],
          [t.tools, "tools", profile.tools],
        ].map(([title, icon, items], index) => (
          <div
            className="skill-group"
            key={icon}
            data-reveal=""
            style={{ "--reveal-delay": `${index * 100}ms` }}
          >
            <span className="skill-icon">
              <Glyph name={icon} size={23} />
            </span>
            <h3>{title}</h3>
            <div className="skill-items">
              {items
                .filter((s) => s.trim())
                .map((skill, i) => (
                  <span key={`${skill}-${i}`}>{skill}</span>
                ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
