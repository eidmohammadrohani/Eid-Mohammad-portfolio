import { useEffect, useRef, useState } from "react";
import { normalizeContent } from "../content.js";
import { navigation } from "./config.js";

async function responseJSON(response) {
  const result = await response
    .json()
    .catch(() => ({ error: "The server could not complete this request." }));
  if (!response.ok) throw Error(result.error || "Request failed.");
  return result;
}

export default function useAdmin() {
  const [uiLang, setUiLang] = useState(() => {
    try {
      return localStorage.getItem("eid-admin-language") === "en" ? "en" : "ps";
    } catch {
      return "ps";
    }
  });
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("eid-theme") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });
  const [tab, setTab] = useState(() =>
    navigation.some((n) => n[0] === location.hash.slice(1))
      ? location.hash.slice(1)
      : "overview",
  );
  const [session, setSession] = useState(null);
  const [data, setData] = useState(null);
  const [etag, setEtag] = useState("");
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [copyLang, setCopyLang] = useState("ps");
  const [storyGroup, setStoryGroup] = useState("introduction");
  const [projectSearch, setProjectSearch] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const saveRef = useRef(null);
  const ps = uiLang === "ps";
  const tr = (en, pa) => (ps ? pa : en);
  const changeTab = (key) => {
    setTab(key);
    history.replaceState(null, "", "#" + key);
    setError("");
  };
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#080808" : "#ffffff");
    document.documentElement.lang = uiLang;
    document.documentElement.dir = ps ? "rtl" : "ltr";
    try {
      localStorage.setItem("eid-theme", theme);
      localStorage.setItem("eid-admin-language", uiLang);
    } catch {}
  }, [theme, uiLang, ps]);
  useEffect(() => {
    const sync = () => {
      try {
        const saved = localStorage.getItem("eid-theme");
        if (saved === "dark" || saved === "light") setTheme(saved);
      } catch {}
    };
    const onStorage = (event) => {
      if (!event.key || event.key === "eid-theme") sync();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", sync);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", sync);
    };
  }, []);
  useEffect(() => {
    fetch("/api/session")
      .then(responseJSON)
      .then(setSession)
      .catch((e) => setError(e.message));
  }, []);
  useEffect(() => {
    if (session?.admin) load();
  }, [session?.admin]);
  useEffect(() => {
    const leave = (e) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", leave);
    return () => window.removeEventListener("beforeunload", leave);
  }, [dirty]);
  useEffect(() => {
    const shortcut = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveRef.current?.();
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  function update(fn) {
    setData((d) => fn(structuredClone(d)));
    setDirty(true);
    setNotice("");
  }
  async function load() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const r = await fetch("/api/content");
      const result = await responseJSON(r);
      setData(normalizeContent(result));
      setEtag(r.headers.get("etag"));
      setDirty(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    if (!data || !dirty || busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const cleaned = structuredClone(data);
      for (const key of ["frontend", "backend", "tools"])
        cleaned.profile[key] = cleaned.profile[key]
          .map((s) => s.trim())
          .filter(Boolean);
      const r = await fetch("/api/content", {
        method: "PUT",
        headers: { "content-type": "application/json", "if-match": etag },
        body: JSON.stringify(cleaned),
      });
      const next = await responseJSON(r);
      setData(normalizeContent(next));
      setEtag(r.headers.get("etag"));
      setDirty(false);
      setNotice(
        tr(
          "Saved. Your portfolio now shows these changes.",
          "خوندي شول. بدلونونه اوس ستا په پورټفولیو کې ښکاري.",
        ),
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  saveRef.current = save;
  async function authenticate(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await responseJSON(
        await fetch(session.configured ? "/api/login" : "/api/setup", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ password, confirmation }),
        }),
      );
      setPassword("");
      setConfirmation("");
      setSession(await responseJSON(await fetch("/api/session")));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function upload(file, projectId = null) {
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 3 * 1024 * 1024
    ) {
      setError(
        tr(
          "Choose a JPG, PNG or WebP image under 3 MB.",
          "د JPG، PNG یا WebP انځور وټاکه چې له ۳ MB کم وي.",
        ),
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await responseJSON(
        await fetch("/api/upload", {
          method: "POST",
          headers: { "content-type": file.type },
          body: file,
        }),
      );
      update((d) => {
        if (projectId) {
          const p = d.projects.find((p) => p.id === projectId);
          if (p) p.image = result.url;
        } else d.profile.photo = result.url;
        return d;
      });
      setNotice(
        tr(
          "Image uploaded. Save changes to use it on your portfolio.",
          "انځور پورته شو. د پلي کېدو لپاره بدلونونه خوندي کړه.",
        ),
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function addProject() {
    const id = crypto.randomUUID();
    update((d) => {
      d.projects.push({
        id,
        name: tr("New project", "نوې پروژه"),
        category: "web",
        type: "",
        color: "mint",
        icon: "↗",
        headline: "",
        psHeadline: "",
        desc: "",
        psDesc: "",
        detail: "",
        psDetail: "",
        url: "",
        repo: "",
        image: "",
        status: "in-progress",
        featured: false,
        visible: false,
      });
      return d;
    });
    setSelectedProject(id);
    setProjectSearch("");
    changeTab("projects");
  }
  function editProject(id, key, value) {
    update((d) => {
      const p = d.projects.find((p) => p.id === id);
      if (p) p[key] = value;
      return d;
    });
  }
  function exportContent() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "eid-portfolio-backup.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function importContent(file) {
    if (!file) return;
    try {
      if (file.size > 300000)
        throw Error(tr("Backup is too large.", "بیک‌اپ ډېر لوی دی."));
      const next = JSON.parse(await file.text());
      if (
        !next.profile ||
        !next.words?.en ||
        !next.words?.ps ||
        !Array.isArray(next.projects)
      )
        throw Error(
          tr("This is not a portfolio backup.", "دا د پورټفولیو بیک‌اپ نه دی."),
        );
      setData(normalizeContent(next));
      setDirty(true);
      setNotice(
        tr(
          "Backup loaded. Review it, then save changes.",
          "بیک‌اپ خلاص شو. له کتلو وروسته یې خوندي کړه.",
        ),
      );
    } catch (e) {
      setError(e.message);
    }
  }
  async function logout() {
    if (
      dirty &&
      !confirm(
        tr(
          "Discard unsaved changes and sign out?",
          "ناخوندي بدلونونه پرېږدې او وځې؟",
        ),
      )
    )
      return;
    setBusy(true);
    try {
      await responseJSON(await fetch("/api/logout", { method: "POST" }));
      setSession({ ...session, admin: false });
      setData(null);
      setDirty(false);
      setError("");
      setNotice("");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return {
    uiLang, setUiLang, theme, setTheme, tab, changeTab,
    session, data, busy, dirty, error, notice,
    password, setPassword, confirmation, setConfirmation,
    copyLang, setCopyLang, storyGroup, setStoryGroup,
    projectSearch, setProjectSearch, selectedProject, setSelectedProject,
    ps, tr, update, load, save, authenticate, upload,
    addProject, editProject, exportContent, importContent, logout,
  };
}
