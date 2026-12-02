import React from "react";
import { Icon, Toggle } from "./ui.jsx";

export default function SettingsPanel({
  data, tr, ps, update, exportContent, importContent, dirty, load,
}) {
  return (
    <>
      <section className="studio-card">
        <h2>
          {tr("Portfolio preferences", "د پورټفولیو تنظیمات")}
        </h2>
        <p className="studio-hint">
          {tr(
            "Defaults apply to first-time visitors. Returning visitors keep their own language and theme.",
            "دا تنظیمات د لومړي ځل لیدونکو لپاره دي. پخواني لیدونکي خپله ټاکلې ژبه او رنګ ساتي.",
          )}
        </p>
        <div className="studio-field-grid">
          <label className="studio-field">
            <span>{tr("Default language", "اصلي ژبه")}</span>
            <select
              value={data.settings.defaultLanguage}
              onChange={(e) =>
                update((d) => {
                  d.settings.defaultLanguage = e.target.value;
                  return d;
                })
              }
            >
              <option value="ps">پښتو</option>
              <option value="en">English</option>
            </select>
          </label>
          <label className="studio-field">
            <span>{tr("Default theme", "اصلي رنګ")}</span>
            <select
              value={data.settings.defaultTheme}
              onChange={(e) =>
                update((d) => {
                  d.settings.defaultTheme = e.target.value;
                  return d;
                })
              }
            >
              <option value="light">{tr("Light", "روښانه")}</option>
              <option value="dark">{tr("Dark", "تیاره")}</option>
            </select>
          </label>
        </div>
        <Toggle
          label={tr("Open to collaboration", "همکارۍ ته چمتو یم")}
          hint={tr(
            "Show your availability in the portfolio introduction.",
            "د همکارۍ حالت په پورټفولیو کې ښکاره کړه.",
          )}
          checked={data.settings.showAvailability}
          onChange={(v) =>
            update((d) => {
              d.settings.showAvailability = v;
              return d;
            })
          }
        />
      </section>
      <section className="studio-card">
        <h2>{tr("Content backup", "د معلوماتو بیک‌اپ")}</h2>
        <p className="studio-hint">
          {tr(
            "Download your text, projects and links. Back up the .data folder separately to keep uploaded images.",
            "د خپلو متنونو، پروژو او لینکونو کاپي ښکته کړه. د انځورونو د ساتلو لپاره د .data فولډر هم کاپي کړه.",
          )}
        </p>
        <div className="studio-backup-actions">
          <button
            className="studio-button secondary"
            onClick={exportContent}
          >
            <Icon name="down" size={17} />
            {tr("Download backup", "بیک‌اپ ښکته کول")}
          </button>
          <label className="studio-button secondary upload-label">
            <Icon name="upload" size={17} />
            {tr("Import backup", "بیک‌اپ پورته کول")}
            <input
              type="file"
              accept="application/json,.json"
              onChange={(e) => {
                importContent(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </section>
      <section className="studio-card studio-session-card">
        <div>
          <h2>{tr("Your workspace", "ستا د کار ځای")}</h2>
          <p className="studio-hint">
            {data.updatedAt
              ? tr("Last saved: ", "وروستی ثبت: ") +
                new Date(data.updatedAt).toLocaleString(
                  ps ? "ps-AF" : "en-GB",
                )
              : tr(
                  "Ready for your first update.",
                  "ستا د لومړي بدلون لپاره چمتو دی.",
                )}
          </p>
        </div>
        <button
          className="studio-button secondary"
          onClick={() => {
            if (
              !dirty ||
              confirm(
                tr(
                  "Discard unsaved edits and reload?",
                  "ناخوندي بدلونونه پرېږدې او معلومات بیا ترلاسه کړې؟",
                ),
              )
            )
              load();
          }}
        >
          {tr(
            "Reload saved content",
            "خوندي معلومات بیا ترلاسه کول",
          )}
        </button>
      </section>
    </>
  );
}
