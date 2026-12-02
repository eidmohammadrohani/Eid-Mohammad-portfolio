import React, { useRef, useState } from "react";
import Glyph from "../Glyph.jsx";
import ProjectCard from "./ProjectCard.jsx";
import { filterProjects } from "../../utils/projects.js";
import { useReveal } from "../../hooks/useReveal.js";

export default function Projects({ t, projects: allProjects, lang }) {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const sectionRef = useRef(null);
  const ps = lang === "ps";
  const projects = filterProjects(allProjects, filter, query);
  useReveal(sectionRef, [allProjects, filter, query, lang]);
  return (
    <section ref={sectionRef} className="work-section section-wrap section-space" id="work">
      <div className="section-heading" data-reveal="">
        <div>
          <span className="section-label">01 / {t.work}</span>
          <h2>{t.workTitle}</h2>
        </div>
        <p>{t.workIntro}</p>
      </div>
      <div className="project-toolbar" data-reveal="">
        <div className="project-filters" role="group" aria-label={t.work}>
          {["all", "web", "management"].map((key) => (
            <button
              key={key}
              aria-pressed={filter === key}
              className={filter === key ? "active" : ""}
              onClick={() => setFilter(key)}
            >
              {t[key]}
              {key === "all" && (
                <span>
                  {allProjects.length.toString().padStart(2, "0")}
                </span>
              )}
            </button>
          ))}
        </div>
        <label className="project-search">
          <Glyph name="search" size={17} />
          <span className="sr-only">{t.searchProjects}</span>
          <input
            type="search"
            placeholder={t.searchProjects}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>
      <div className="project-grid">
        {projects.map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            index={index}
            number={allProjects.indexOf(project) + 1}
            t={t}
            ps={ps}
          />
        ))}
      </div>
      {projects.length === 0 && (
        <div className="empty-projects" role="status">
          <Glyph name="search" size={30} />
          <p>{t.noProjects}</p>
          <button
            className="button button-outline"
            onClick={() => {
              setFilter("all");
              setQuery("");
            }}
          >
            {t.clearFilters}
          </button>
        </div>
      )}
    </section>
  );
}
