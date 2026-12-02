import React from "react";
import { Icon } from "./ui.jsx";

export default function OverviewPanel({
  data, uiLang, tr, addProject, changeTab, setSelectedProject, setProjectSearch,
}) {
  const activeLinks = data.socials.filter((social) => social.url.trim());
  const shownProjects = data.projects.filter((project) => project.visible);
  const skillCount = ["frontend", "backend", "tools"].reduce(
    (count, key) => count + data.profile[key].filter((skill) => skill.trim()).length,
    0,
  );
  return (
    <>
      <section className="studio-welcome">
        <div>
          <span className="studio-eyebrow">
            {tr(
              "WELCOME TO YOUR STUDIO",
              "خپل داشبورډ ته ښه راغلې",
            )}
          </span>
          <h2>
            {tr("Hello,", "سلام،")} {data.words[uiLang].name}
            <span>✦</span>
          </h2>
          <p>
            {tr(
              "Your story is always evolving. This is where your portfolio grows with you.",
              "ستا معلومات، پروژې او مهارتونه؛ دلته یې په اسانۍ تازه او منظم کړه.",
            )}
          </p>
          <button
            className="studio-button"
            onClick={addProject}
            disabled={data.projects.length >= 30}
          >
            <Icon name="plus" size={18} />
            {tr("Add a project", "پروژه زیاته کړه")}
          </button>
        </div>
        <img
          src={data.profile.photo}
          alt={tr("Your portrait", "ستا انځور")}
        />
      </section>
      <div className="studio-stats">
        {[
          [data.projects.length, "Projects", "پروژې", "folder"],
          [
            shownProjects.length,
            "Visible projects",
            "ښکاره پروژې",
            "eye",
          ],
          [skillCount, "Skills", "مهارتونه", "code"],
          [
            activeLinks.length,
            "Social links",
            "ټولنیز لینکونه",
            "link",
          ],
        ].map(([count, en, pa, icon]) => (
          <div className="studio-stat" key={en}>
            <span>
              <Icon name={icon} />
            </span>
            <b>{count}</b>
            <p>{tr(en, pa)}</p>
          </div>
        ))}
      </div>
      <div className="studio-overview-grid">
        <section className="studio-card">
          <div className="studio-card-heading">
            <div>
              <span className="studio-eyebrow">
                {tr("YOUR COLLECTION", "ستا کارونه")}
              </span>
              <h2>{tr("Project collection", "د پروژو ټولګه")}</h2>
            </div>
            <button
              className="studio-text-button"
              onClick={() => changeTab("projects")}
            >
              {tr("Manage all", "ټولې تنظیم کړه")}
              <Icon name="arrow" size={15} />
            </button>
          </div>
          {data.projects.length ? (
            data.projects.slice(0, 4).map((p) => (
              <button
                className="studio-project-row"
                key={p.id}
                onClick={() => {
                  setSelectedProject(p.id);
                  setProjectSearch("");
                  changeTab("projects");
                }}
              >
                <span className={"project-row-symbol " + p.color}>
                  {p.icon || "↗"}
                </span>
                <span>
                  <b>{p.name}</b>
                  <small>
                    {p.type ||
                      tr(
                        "Add technologies",
                        "ټکنالوژۍ ورزیاتې کړه",
                      )}
                  </small>
                </span>
                <span
                  className={
                    "studio-status " +
                    (p.visible ? "visible" : "draft")
                  }
                >
                  {p.visible
                    ? tr("Visible", "ښکاره")
                    : tr("Hidden", "پټه")}
                </span>
                <Icon name="arrow" size={16} />
              </button>
            ))
          ) : (
            <p>
              {tr(
                "Your next project belongs here.",
                "خپله لومړۍ پروژه دلته زیاته کړه.",
              )}
            </p>
          )}
        </section>
        <section className="studio-card studio-checklist">
          <span className="studio-eyebrow">
            {tr("A GOOD PLACE TO START", "له دې ځایه پیل کړه")}
          </span>
          <h2>{tr("Make it your own", "خپل معلومات بشپړ کړه")}</h2>
          {[
            [
              "profile",
              !!data.profile.photo,
              "Add your portrait & contact",
              "خپل انځور او اړیکې تنظیم کړه",
            ],
            [
              "story",
              !!data.words.en.aboutCopy &&
                !!data.words.ps.aboutCopy,
              "Tell your story in both languages",
              "خپله پېژندنه په دواړو ژبو ولیکه",
            ],
            [
              "projects",
              data.projects.some((p) => p.url),
              "Add live links to your projects",
              "د پروژو فعال لینکونه ورزیات کړه",
            ],
            [
              "socials",
              data.socials.length > 0 &&
                data.socials.every((s) => s.url),
              "Complete your social accounts",
              "ټولنیز لینکونه بشپړ کړه",
            ],
          ].map(([key, done, en, pa]) => (
            <button key={key} onClick={() => changeTab(key)}>
              <span className={done ? "done" : ""}>
                <Icon name={done ? "check" : "plus"} size={14} />
              </span>
              {tr(en, pa)}
              <Icon name="arrow" size={14} />
            </button>
          ))}
        </section>
      </div>
    </>
  );
}
