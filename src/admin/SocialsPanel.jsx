import React from "react";
import { Icon, Field } from "./ui.jsx";
import { platformNames } from "./config.js";

export default function SocialsPanel({ data, tr, update }) {
  return (
    <section className="studio-card">
      <div className="studio-card-heading">
        <div>
          <h2>
            {tr("Every way to connect", "ستا ټولې ټولنیزې اړیکې")}
          </h2>
          <p className="studio-hint">
            {tr(
              "Profiles are named for you. Add the real HTTPS link to show one on your portfolio. Empty links stay hidden.",
              "حسابونه ستا په نوم چمتو دي. د ښکاره کېدو لپاره اصلي HTTPS لینک ورزیات کړه. تش لینکونه پټ پاتې کېږي.",
            )}
          </p>
        </div>
        <button
          className="studio-button secondary"
          disabled={data.socials.length >= 16}
          onClick={() =>
            update((d) => {
              d.socials.push({
                id: crypto.randomUUID(),
                platform: "website",
                label:
                  data.words.en.name +
                  " " +
                  data.words.en.surname.replace(/\.$/, ""),
                url: "",
              });
              return d;
            })
          }
        >
          <Icon name="plus" size={17} />
          {tr("Add account", "حساب زیاتول")}
        </button>
      </div>
      <div className="studio-social-list">
        {data.socials.map((social, i) => (
          <div className="studio-social-editor" key={social.id}>
            <span
              className={"social-platform-mark " + social.platform}
            >
              {social.platform === "github"
                ? "GH"
                : social.platform === "linkedin"
                  ? "in"
                  : social.platform === "facebook"
                    ? "f"
                    : social.platform === "instagram"
                      ? "◎"
                      : social.platform === "telegram"
                        ? "↗"
                        : social.platform === "youtube"
                          ? "▶"
                          : social.platform === "x"
                            ? "𝕏"
                            : "↗"}
            </span>
            <label className="studio-field">
              <span>{tr("Platform", "شبکه")}</span>
              <select
                value={social.platform}
                onChange={(e) =>
                  update((d) => {
                    d.socials[i].platform = e.target.value;
                    return d;
                  })
                }
              >
                {Object.entries(platformNames).map(
                  ([key, name]) => (
                    <option value={key} key={key}>
                      {name}
                    </option>
                  ),
                )}
              </select>
            </label>
            <Field
              label={tr("Display name", "ښکاره نوم")}
              value={social.label}
              onChange={(v) =>
                update((d) => {
                  d.socials[i].label = v;
                  return d;
                })
              }
            />
            <Field
              label={tr("Profile URL", "د حساب لینک")}
              type="url"
              dir="ltr"
              placeholder="https://…"
              value={social.url}
              onChange={(v) =>
                update((d) => {
                  d.socials[i].url = v.trim();
                  if (social.platform === "github" && v.trim())
                    d.profile.github = v.trim();
                  return d;
                })
              }
            />
            <button
              className="studio-icon-button danger"
              aria-label={
                tr("Remove account: ", "حساب ړنګول: ") +
                social.label
              }
              onClick={() =>
                update((d) => {
                  d.socials.splice(i, 1);
                  return d;
                })
              }
            >
              <Icon name="trash" size={17} />
            </button>
          </div>
        ))}
      </div>
      {!data.socials.length && (
        <p className="studio-hint">
          {tr(
            "Add your first social account.",
            "خپل لومړی ټولنیز حساب زیات کړه.",
          )}
        </p>
      )}
    </section>
  );
}
