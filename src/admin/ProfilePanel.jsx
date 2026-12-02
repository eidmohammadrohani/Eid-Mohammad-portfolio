import React from "react";
import { Icon, Field } from "./ui.jsx";

export default function ProfilePanel({ data, tr, upload, update, changeTab }) {
  return (
    <>
      <section className="studio-card studio-photo-editor">
        <img
          src={data.profile.photo}
          alt={tr("Current portrait", "اوسنی انځور")}
        />
        <div>
          <h2>
            {tr("A face to your name", "ستا د پېژندنې انځور")}
          </h2>
          <p>
            {tr(
              "Use a clear portrait. JPG, PNG or WebP, up to 3 MB.",
              "روښانه انځور وکاروه. JPG، PNG یا WebP، تر ۳ MB پورې.",
            )}
          </p>
          <label className="studio-button secondary upload-label">
            <Icon name="upload" size={17} />
            {tr("Upload portrait", "انځور پورته کړه")}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                upload(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </section>
      <section className="studio-card">
        <h2>{tr("Contact information", "د اړیکو معلومات")}</h2>
        <p className="studio-hint">
          {tr(
            "These details appear on your public portfolio.",
            "دا معلومات ستا په پورټفولیو کې ښکاره کېږي.",
          )}
        </p>
        <div className="studio-field-grid">
          {[
            ["email", "Email address", "ایمیل", "email"],
            ["phone", "Phone number", "د ټیلیفون شمېره", "tel"],
            [
              "whatsapp",
              "WhatsApp number",
              "د واټس‌اپ شمېره",
              "text",
            ],
          ].map(([key, en, pa, type]) => (
            <Field
              key={key}
              label={tr(en, pa)}
              type={type}
              dir="ltr"
              value={data.profile[key]}
              hint={
                key === "whatsapp"
                  ? tr(
                      "Country code + number, digits only. Example: 93708972258",
                      "د هېواد کوډ او شمېره، یوازې عددونه. بېلګه: 93708972258",
                    )
                  : key === "phone"
                    ? tr(
                        "Include the country code, e.g. +93711790826",
                        "د هېواد کوډ هم ولیکه، لکه +93711790826",
                      )
                    : undefined
              }
              onChange={(v) =>
                update((d) => {
                  d.profile[key] = v.trim();
                  return d;
                })
              }
            />
          ))}
        </div>
        <button
          className="studio-text-button"
          onClick={() => changeTab("socials")}
        >
          {tr("Manage social profiles", "ټولنیز حسابونه تنظیم کړه")}
          <Icon name="arrow" size={16} />
        </button>
      </section>
    </>
  );
}
