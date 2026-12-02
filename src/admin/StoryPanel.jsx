import React from "react";
import { Field } from "./ui.jsx";
import { storyGroups, fieldNames } from "./config.js";

export default function StoryPanel({
  data, tr, copyLang, setCopyLang, storyGroup, setStoryGroup, update,
}) {
  return (
    <>
      <div className="studio-edit-toolbar">
        <div className="studio-segmented">
          <button
            className={copyLang === "ps" ? "active" : ""}
            onClick={() => setCopyLang("ps")}
          >
            پښتو
          </button>
          <button
            className={copyLang === "en" ? "active" : ""}
            onClick={() => setCopyLang("en")}
          >
            English
          </button>
        </div>
        <label className="studio-select-label">
          <span>{tr("Content section", "د معلوماتو برخه")}</span>
          <select
            value={storyGroup}
            onChange={(e) => setStoryGroup(e.target.value)}
          >
            {[
              ["introduction", "Introduction", "پېژندنه"],
              [
                "biography",
                "About & experience",
                "زما په اړه او تجربه",
              ],
              ["education", "Education", "زده کړې"],
              ["sections", "Section headings", "د برخو سرلیکونه"],
              [
                "interface",
                "Buttons & labels",
                "تڼۍ او نور متنونه",
              ],
            ].map(([v, en, pa]) => (
              <option value={v} key={v}>
                {tr(en, pa)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <section className="studio-card">
        <h2>
          {copyLang === "ps" ? "پښتو معلومات" : "English content"}
        </h2>
        <p className="studio-hint">
          {tr(
            "Edit each language separately. Your portfolio switches between both.",
            "د هرې ژبې معلومات جلا بدل کړه. پورټفولیو په دواړو ژبو کار کوي.",
          )}
        </p>
        <div className="studio-field-grid">
          {(storyGroup === "interface"
            ? Object.keys(data.words[copyLang]).filter(
                (k) =>
                  !Object.values(storyGroups).flat().includes(k),
              )
            : storyGroups[storyGroup]
          )
            .filter((k) => k in data.words[copyLang])
            .map((key) => (
              <Field
                key={key}
                label={
                  fieldNames[key]
                    ? tr(...fieldNames[key])
                    : key.replace(/([A-Z])/g, " $1")
                }
                dir={copyLang === "ps" ? "rtl" : "ltr"}
                value={data.words[copyLang][key]}
                multiline={/copy|intro|detail|sub|hero/i.test(key)}
                onChange={(v) =>
                  update((d) => {
                    d.words[copyLang][key] = v;
                    return d;
                  })
                }
              />
            ))}
        </div>
      </section>
    </>
  );
}
