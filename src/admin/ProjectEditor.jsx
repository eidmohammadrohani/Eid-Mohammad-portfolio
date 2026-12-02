import React from "react";
import { Icon, Field, Toggle } from "./ui.jsx";

export default function ProjectEditor({
  project: p, index: i, projectCount, tr, selectedProject,
  setSelectedProject, update, upload, editProject,
}) {
  return (
    <section
      className={
        "studio-card studio-project-editor " +
        (selectedProject === p.id ? "expanded" : "")
      }
    >
      <div className="project-editor-heading">
        <button
          className="project-expand"
          onClick={() =>
            setSelectedProject(
              selectedProject === p.id ? null : p.id,
            )
          }
          aria-expanded={selectedProject === p.id}
        >
          <span className={"project-row-symbol " + p.color}>
            {p.icon || "↗"}
          </span>
          <span>
            <b>
              {p.name ||
                tr("Untitled project", "بې نومه پروژه")}
            </b>
            <small>
              {p.type ||
                tr(
                  "Add project details",
                  "د پروژې معلومات ولیکه",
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
          <Icon
            name={selectedProject === p.id ? "up" : "down"}
            size={17}
          />
        </button>
        <div className="project-editor-actions">
          <button
            className="studio-icon-button"
            aria-label={
              tr("Move up: ", "پورته کول: ") + p.name
            }
            disabled={i === 0}
            onClick={() =>
              update((d) => {
                [d.projects[i - 1], d.projects[i]] = [
                  d.projects[i],
                  d.projects[i - 1],
                ];
                return d;
              })
            }
          >
            <Icon name="up" size={17} />
          </button>
          <button
            className="studio-icon-button"
            aria-label={
              tr("Move down: ", "ښکته کول: ") + p.name
            }
            disabled={i === projectCount - 1}
            onClick={() =>
              update((d) => {
                [d.projects[i + 1], d.projects[i]] = [
                  d.projects[i],
                  d.projects[i + 1],
                ];
                return d;
              })
            }
          >
            <Icon name="down" size={17} />
          </button>
          <button
            className="studio-icon-button danger"
            aria-label={tr("Remove: ", "ړنګول: ") + p.name}
            onClick={() => {
              if (
                confirm(
                  tr(
                    "Remove this project? Save changes to apply.",
                    "دا پروژه ړنګه کړې؟ د پلي کېدو لپاره یې بیا خوندي کړه.",
                  ),
                )
              )
                update((d) => {
                  d.projects = d.projects.filter(
                    (item) => item.id !== p.id,
                  );
                  return d;
                });
            }}
          >
            <Icon name="trash" size={17} />
          </button>
        </div>
      </div>
      {selectedProject === p.id && (
        <div className="project-editor-content">
          <div className="studio-project-cover">
            {p.image ? (
              <img src={p.image} alt={p.name} />
            ) : (
              <span className={p.color}>
                <Icon name="folder" size={36} />
                <b>{tr("Project cover", "د پروژې انځور")}</b>
              </span>
            )}
            <div>
              <label className="studio-button secondary upload-label">
                <Icon name="upload" size={17} />
                {tr("Upload cover", "انځور پورته کول")}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    upload(e.target.files?.[0], p.id);
                    e.target.value = "";
                  }}
                />
              </label>
              <small>JPG / PNG / WebP · 3 MB</small>
              {p.image && (
                <button
                  className="studio-text-button danger"
                  onClick={() =>
                    editProject(p.id, "image", "")
                  }
                >
                  {tr("Remove image", "انځور لیرې کول")}
                </button>
              )}
            </div>
          </div>
          <div className="studio-field-grid">
            <Field
              label={tr("Project name", "د پروژې نوم")}
              value={p.name}
              maxLength={150}
              onChange={(v) => editProject(p.id, "name", v)}
            />
            <Field
              label={tr("Technologies", "ټکنالوژۍ")}
              value={p.type}
              placeholder="React · Node.js · MongoDB"
              onChange={(v) => editProject(p.id, "type", v)}
            />
            <Field
              label={tr(
                "Live project URL (optional)",
                "د فعالې پروژې لینک (اختیاري)",
              )}
              dir="ltr"
              type="url"
              placeholder="https://…"
              value={p.url}
              onChange={(v) =>
                editProject(p.id, "url", v.trim())
              }
            />
            <Field
              label={tr(
                "Source code URL (optional)",
                "د کوډ لینک (اختیاري)",
              )}
              dir="ltr"
              type="url"
              placeholder="https://github.com/…"
              value={p.repo}
              onChange={(v) =>
                editProject(p.id, "repo", v.trim())
              }
            />
            <label className="studio-field">
              <span>{tr("Category", "ډول")}</span>
              <select
                value={p.category}
                onChange={(e) =>
                  editProject(
                    p.id,
                    "category",
                    e.target.value,
                  )
                }
              >
                <option value="web">
                  {tr("Web application", "ویب اپلیکیشن")}
                </option>
                <option value="management">
                  {tr("Management system", "مدیریتي سیستم")}
                </option>
              </select>
            </label>
            <label className="studio-field">
              <span>
                {tr("Project status", "د پروژې حالت")}
              </span>
              <select
                value={p.status}
                onChange={(e) =>
                  editProject(p.id, "status", e.target.value)
                }
              >
                <option value="concept">
                  {tr(
                    "Concept / learning project",
                    "مفکوره / زده‌کړیزه پروژه",
                  )}
                </option>
                <option value="in-progress">
                  {tr("In progress", "کار پرې روان دی")}
                </option>
                <option value="completed">
                  {tr("Completed", "بشپړه شوې")}
                </option>
              </select>
            </label>
            <label className="studio-field">
              <span>{tr("Cover color", "د انځور رنګ")}</span>
              <select
                value={p.color}
                onChange={(e) =>
                  editProject(p.id, "color", e.target.value)
                }
              >
                <option value="mint">
                  {tr("Mint", "شنه")}
                </option>
                <option value="lavender">
                  {tr("Lavender", "ارغواني")}
                </option>
                <option value="sand">
                  {tr("Sand", "شګلنه")}
                </option>
              </select>
            </label>
            <Field
              label={tr("Project symbol", "د پروژې نښه")}
              value={p.icon}
              maxLength={8}
              onChange={(v) => editProject(p.id, "icon", v)}
            />
            {[
              ["headline", "Headline (English)"],
              ["psHeadline", "سرلیک (پښتو)"],
              ["desc", "Description (English)"],
              ["psDesc", "لنډ معلومات (پښتو)"],
              ["detail", "Full project details (English)"],
              ["psDetail", "بشپړ معلومات (پښتو)"],
            ].map(([key, label]) => (
              <Field
                key={key}
                label={label}
                dir={key.startsWith("ps") ? "rtl" : "ltr"}
                multiline={
                  !key.toLowerCase().includes("headline")
                }
                value={p[key]}
                onChange={(v) => editProject(p.id, key, v)}
              />
            ))}
          </div>
          <div className="project-toggle-grid">
            <Toggle
              label={tr(
                "Show on portfolio",
                "په پورټفولیو کې ښکاره کول",
              )}
              hint={tr(
                "Turn off to keep this project hidden.",
                "په بندولو سره پروژه پټه پاتې کېږي.",
              )}
              checked={p.visible}
              onChange={(v) =>
                editProject(p.id, "visible", v)
              }
            />
            <Toggle
              label={tr("Featured project", "غوره پروژه")}
              hint={tr(
                "Highlight it in your collection.",
                "دا پروژه په ټولګه کې ځانګړې کړه.",
              )}
              checked={p.featured}
              onChange={(v) =>
                editProject(p.id, "featured", v)
              }
            />
          </div>
        </div>
      )}
    </section>
  );
}
