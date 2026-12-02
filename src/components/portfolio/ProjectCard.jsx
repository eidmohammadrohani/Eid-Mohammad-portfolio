import React from "react";
import Glyph from "../Glyph.jsx";
import { sitePath } from "../../config/site.js";

export default function ProjectCard({ project, index, number, t, ps }) {
  const statusLabel = (status) => status === "completed"
    ? t.statusCompleted
    : status === "in-progress" ? t.statusProgress : t.statusConcept;
  return (
    <article
      className="project-card"
      data-reveal=""
      style={{ "--reveal-delay": `${(index % 3) * 100}ms` }}
    >
      <div className={`project-art ${project.color || "mint"}`}>
        {project.image ? (
          <img
            src={sitePath(project.image)}
            alt={project.name}
            loading="lazy"
          />
        ) : (
          <>
            <div className="art-grid" aria-hidden="true" />
            <span className="art-index" aria-hidden="true">
              {String(number).padStart(2, "0")}
            </span>
            <div className="art-title">
              <span className="art-symbol" aria-hidden="true">
                {project.icon || <Glyph name="code" size={26} />}
              </span>
              <h3 dir="auto">{project.name}</h3>
              <p>
                {ps
                  ? project.psHeadline || project.headline
                  : project.headline}
              </p>
            </div>
          </>
        )}
        <div className="project-art-labels">
          <span
            className={`project-status status-${project.status || "concept"}`}
          >
            {statusLabel(project.status)}
          </span>
          {project.featured && (
            <span className="featured-label">{t.featured}</span>
          )}
        </div>
      </div>
      <div className="project-copy">
        <p className="project-category">
          {project.category === "management" ? t.management : t.web}
        </p>
        <h3 dir="auto">{project.name}</h3>
        <p className="project-description">
          {ps ? project.psDesc || project.desc : project.desc}
        </p>
        <div className="project-tech">
          {project.type
            .split(/[·,|]/)
            .map((s) => s.trim())
            .filter(Boolean)
            .map((technology, i) => (
              <span key={`${technology}-${i}`}>{technology}</span>
            ))}
        </div>
        <details className="project-details">
          <summary>
            {t.projectDetails}
            <span aria-hidden="true">+</span>
          </summary>
          <p>
            {ps ? project.psDetail || project.detail : project.detail}
          </p>
        </details>
        {(project.url || project.repo) && (
          <div className="project-links">
            {project.url && (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.viewProject}
                <Glyph name="arrow" size={16} />
              </a>
            )}
            {project.repo && (
              <a
                href={project.repo}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Glyph name="github" size={16} />
                {t.sourceCode}
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
