export function filterProjects(projects, category, query) {
  const search = query.trim().toLocaleLowerCase();
  return projects.filter((project) => {
    if (category !== "all" && project.category !== category) return false;
    return [project.name, project.type, project.desc, project.psDesc,
      project.headline, project.psHeadline, project.detail, project.psDetail]
      .join(" ").toLocaleLowerCase().includes(search);
  });
}
