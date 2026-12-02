import React from "react";
import { Icon } from "./ui.jsx";
import ProjectEditor from "./ProjectEditor.jsx";

export default function ProjectsPanel({
  data, tr, projectSearch, setProjectSearch, addProject,
  selectedProject, setSelectedProject, update, upload, editProject,
}) {
  const query = projectSearch.trim().toLocaleLowerCase();
  const projects = data.projects
    .map((project, index) => ({ project, index }))
    .filter(({ project }) =>
      `${project.name} ${project.type}`.toLocaleLowerCase().includes(query),
    );
  return (
    <>
      <div className="studio-edit-toolbar">
        <label className="studio-search">
          <Icon name="search" size={18} />
          <input
            aria-label={tr("Search projects", "د پروژې لټون")}
            placeholder={tr(
              "Search your projects…",
              "خپله پروژه ولټوه…",
            )}
            value={projectSearch}
            onChange={(e) => setProjectSearch(e.target.value)}
          />
        </label>
        <button
          className="studio-button"
          onClick={addProject}
          disabled={data.projects.length >= 30}
        >
          <Icon name="plus" size={18} />
          {tr("Add project", "پروژه زیاتول")}
        </button>
      </div>
      <p className="studio-hint">
        {tr(
          "New projects start hidden. Add the details, turn on visibility, then save.",
          "نوې پروژه په پیل کې پټه وي. معلومات یې ولیکه، ښکاره کول یې فعال او بیا یې خوندي کړه.",
        )}
      </p>
      {!data.projects.length && (
        <div className="studio-empty">
          <Icon name="folder" size={40} />
          <h2>
            {tr(
              "Your next idea starts here",
              "خپله لومړۍ پروژه زیاته کړه",
            )}
          </h2>
          <button className="studio-button" onClick={addProject}>
            {tr("Add your first project", "لومړۍ پروژه زیاتول")}
          </button>
        </div>
      )}
      {projects.map(({ project, index }) => (
          <ProjectEditor
            key={project.id}
            project={project}
            index={index}
            projectCount={data.projects.length}
            tr={tr}
            selectedProject={selectedProject}
            setSelectedProject={setSelectedProject}
            update={update}
            upload={upload}
            editProject={editProject}
          />
      ))}
      {data.projects.length > 0 && projects.length === 0 && (
          <div className="studio-empty">
            {tr("No matching projects.", "پروژه ونه موندل شوه.")}
          </div>
      )}
    </>
  );
}
