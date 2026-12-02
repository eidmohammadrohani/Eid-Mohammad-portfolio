import React from "react";
import { Icon, Field } from "./ui.jsx";

export default function AuthScreen({
  session, tr, error, setUiLang, ps, theme, setTheme,
  authenticate, password, setPassword, confirmation, setConfirmation, busy,
}) {
  if (!session)
    return (
      <main className="studio-loading">
        <span className="studio-mark">
          EK<span>.</span>
        </span>
        <h1>{tr("Opening your studio", "ستا داشبورډ خلاصېږي")}</h1>
        <p role={error ? "alert" : "status"}>
          {error || tr("Checking your account…", "ستا حساب کتل کېږي…")}
        </p>
        {error && (
          <button className="studio-button" onClick={() => location.reload()}>
            {tr("Try again", "بیا هڅه وکړه")}
          </button>
        )}
        <a href="/">{tr("Back to portfolio", "پورټفولیو ته ستنېدل")}</a>
      </main>
    );
  if (!session.admin)
    return (
      <main className="studio-auth">
        <section className="auth-story">
          <a className="studio-mark" href="/">
            EK<span>.</span>
          </a>
          <span className="studio-eyebrow">PORTFOLIO STUDIO / داشبورډ</span>
          <h1>
            {tr(
              "Your portfolio.\nOn your terms.",
              "ستا پورټفولیو.\nستا په خوښه.",
            )}
          </h1>
          <p>
            {tr(
              "A home for your work, your story and everything you build next.",
              "ستا د معلوماتو، مهارتونو او راتلونکو پروژو د تنظیم لپاره یو ځای.",
            )}
          </p>
          <ul>
            {[
              ["user", "Your story & profile", "ستا پېژندنه او معلومات"],
              ["folder", "Projects you can grow", "د پروژو زیاتول او سمول"],
              ["link", "Every way to connect", "ټولې اړیکې په یوه ځای کې"],
            ].map(([icon, en, pa]) => (
              <li key={icon}>
                <Icon name={icon} />
                {tr(en, pa)}
              </li>
            ))}
          </ul>
          <span className="auth-signature">EID MOHAMMAD KHAROTI</span>
        </section>
        <section className="auth-form-area">
          <div className="auth-preferences">
            <button onClick={() => setUiLang(ps ? "en" : "ps")}>
              {ps ? "English" : "پښتو"}
            </button>
            <button
              aria-label={
                theme === "dark"
                  ? tr("Switch to day mode", "د ورځې بڼه")
                  : tr("Switch to night mode", "د شپې بڼه")
              }
              title={
                theme === "dark"
                  ? tr("Switch to day mode", "د ورځې بڼه")
                  : tr("Switch to night mode", "د شپې بڼه")
              }
              aria-pressed={theme === "dark"}
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            >
              <Icon name={theme === "light" ? "moon" : "sun"} />
            </button>
          </div>
          <div className="auth-form">
            <span className="studio-badge">
              <Icon name="settings" size={15} />
              {session.configured
                ? tr("OWNER ACCESS", "د مالک لاسرسی")
                : tr("FIRST-TIME SETUP", "لومړی ځل تنظیم")}
            </span>
            <h2>
              {session.configured
                ? tr("Welcome back.", "بیا ښه راغلې.")
                : tr("Make it yours.", "خپل داشبورډ چمتو کړه.")}
            </h2>
            <p>
              {session.configured
                ? tr(
                    "Sign in to update your portfolio.",
                    "د پورټفولیو د بدلولو لپاره ننوځه.",
                  )
                : tr(
                    "Choose an admin password. You will use it to manage your website.",
                    "د اډمین پاسورډ وټاکه. وروسته به په همدې پاسورډ خپل ویب‌سایټ اداره کوې.",
                  )}
            </p>
            {session.local ? (
              <form onSubmit={authenticate}>
                <Field
                  label={tr("Admin password", "د اډمین پاسورډ")}
                  type="password"
                  required
                  minLength={12}
                  maxLength={200}
                  autoComplete={
                    session.configured ? "current-password" : "new-password"
                  }
                  value={password}
                  onChange={setPassword}
                  hint={
                    !session.configured
                      ? tr(
                          "Use at least 12 characters.",
                          "لږ تر لږه ۱۲ توري وکاروه.",
                        )
                      : undefined
                  }
                />
                {!session.configured && (
                  <Field
                    label={tr("Confirm password", "پاسورډ بیا ولیکه")}
                    type="password"
                    required
                    minLength={12}
                    maxLength={200}
                    autoComplete="new-password"
                    value={confirmation}
                    onChange={setConfirmation}
                  />
                )}
                <button className="studio-button auth-submit" disabled={busy}>
                  {busy
                    ? tr("Please wait…", "لږ انتظار…")
                    : session.configured
                      ? tr("Open dashboard", "داشبورډ ته ننوتل")
                      : tr("Create dashboard access", "پاسورډ خوندي او ننوتل")}
                  <Icon name="arrow" size={18} />
                </button>
              </form>
            ) : (
              <a
                className="studio-button"
                href="/signin-with-chatgpt?return_to=%2Fadmin"
                target="_top"
              >
                {tr("Sign in with ChatGPT", "د ChatGPT له لارې ننوتل")}
                <Icon name="arrow" size={18} />
              </a>
            )}
            {error && (
              <div className="studio-message error" role="alert">
                {error}
              </div>
            )}
            <a className="auth-back" href="/">
              {tr("← Back to your portfolio", "پورټفولیو ته ستنېدل ←")}
            </a>
          </div>
        </section>
      </main>
    );

  return null;
}
