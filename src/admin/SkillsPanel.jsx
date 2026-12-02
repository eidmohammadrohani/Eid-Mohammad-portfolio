import React from "react";
import { Icon, Field } from "./ui.jsx";

export default function SkillsPanel({ data, tr, update }) {
  return (
    <section className="studio-card">
      <h2>{tr("Your technical toolkit", "ستا تخنیکي مهارتونه")}</h2>
      <p className="studio-hint">
        {tr(
          "One skill per line. Empty lines are ignored when saved.",
          "هر مهارت په جلا کرښه کې ولیکه. تشې کرښې نه ښکاره کېږي.",
        )}
      </p>
      <div className="studio-skills-grid">
        {[
          ["frontend", "Frontend", "د ویب ظاهري برخه"],
          ["backend", "Backend & databases", "بک‌اېنډ او ډیټابیس"],
          ["tools", "Tools & workflow", "کاري وسایل"],
        ].map(([key, en, pa]) => (
          <div key={key}>
            <span className="studio-skill-icon">
              <Icon name="code" />
            </span>
            <Field
              multiline
              rows={9}
              label={tr(en, pa)}
              value={data.profile[key].join("\n")}
              dir="ltr"
              onChange={(v) =>
                update((d) => {
                  d.profile[key] = v.split("\n");
                  return d;
                })
              }
            />
            <div className="studio-skill-preview">
              {data.profile[key]
                .filter((s) => s.trim())
                .map((s, i) => (
                  <span key={i}>{s}</span>
                ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
