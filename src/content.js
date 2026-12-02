import defaults from "./defaults.json";

const copy = (value) => structuredClone(value);
const record = (value) =>
  value && typeof value === "object" && !Array.isArray(value) ? value : {};
const text = (value, fallback = "") =>
  typeof value === "string" ? value : fallback;
const textRecord = (value) =>
  Object.fromEntries(
    Object.entries(record(value)).filter(
      ([, item]) => typeof item === "string",
    ),
  );

/** Preserve saved IDs and repair duplicates before the dashboard edits by ID. */
function uniqueIds(items, prefix) {
  const reserved = new Set(items.map((item) => text(item.id)).filter(Boolean));
  const used = new Set();
  return items.map((item, index) => {
    let id = text(item.id);
    if (!id || used.has(id)) {
      let suffix = index + 1;
      do {
        id = `${prefix}-${suffix++}`;
      } while (reserved.has(id) || used.has(id));
    }
    used.add(id);
    return { ...item, id };
  });
}

/** Keep portfolios saved by earlier versions usable as new dashboard fields are added. */
export function normalizeContent(value) {
  const source = record(value);
  const profile = { ...copy(defaults.profile), ...record(source.profile) };
  for (const [key, value] of Object.entries(defaults.profile)) {
    if (typeof value === "string") profile[key] = text(profile[key], value);
  }
  for (const key of ["frontend", "backend", "tools"]) {
    profile[key] = Array.isArray(profile[key])
      ? profile[key].filter((item) => typeof item === "string")
      : copy(defaults.profile[key]);
  }
  const words = record(source.words);
  const projects = Array.isArray(source.projects)
    ? source.projects
    : defaults.projects;
  const socials = Array.isArray(source.socials)
    ? source.socials
    : defaults.socials.map((item) =>
        item.platform === "github" ? { ...item, url: profile.github } : item,
      );
  return {
    ...copy(defaults),
    ...source,
    profile,
    words: {
      en: { ...copy(defaults.words.en), ...textRecord(words.en) },
      ps: { ...copy(defaults.words.ps), ...textRecord(words.ps) },
    },
    projects: uniqueIds(
      projects
        .filter(
          (project) =>
            project && typeof project === "object" && !Array.isArray(project),
        )
        .map((project) => {
          const result = { ...copy(project) };
          for (const key of [
            "name",
            "type",
            "icon",
            "headline",
            "psHeadline",
            "desc",
            "psDesc",
            "detail",
            "psDetail",
            "url",
            "repo",
            "image",
          ])
            result[key] = text(project[key]);
          return {
            ...result,
            id: text(project.id),
            category: ["web", "management"].includes(project.category)
              ? project.category
              : "web",
            color: ["mint", "lavender", "sand"].includes(project.color)
              ? project.color
              : "mint",
            status: ["concept", "in-progress", "completed"].includes(
              project.status,
            )
              ? project.status
              : "concept",
            featured:
              typeof project.featured === "boolean" ? project.featured : false,
            visible:
              typeof project.visible === "boolean" ? project.visible : true,
          };
        }),
      "project",
    ),
    socials: uniqueIds(
      socials
        .filter(
          (social) =>
            social && typeof social === "object" && !Array.isArray(social),
        )
        .map((social) => ({
          id: text(social.id),
          platform: [
            "github",
            "linkedin",
            "facebook",
            "instagram",
            "x",
            "telegram",
            "youtube",
            "website",
          ].includes(social.platform)
            ? social.platform
            : "website",
          label: text(social.label),
          url: text(social.url),
        })),
      "social",
    ),
    settings: {
      defaultLanguage: ["en", "ps"].includes(source.settings?.defaultLanguage)
        ? source.settings.defaultLanguage
        : defaults.settings.defaultLanguage,
      defaultTheme: ["light", "dark"].includes(source.settings?.defaultTheme)
        ? source.settings.defaultTheme
        : defaults.settings.defaultTheme,
      showAvailability:
        typeof source.settings?.showAvailability === "boolean"
          ? source.settings.showAvailability
          : defaults.settings.showAvailability,
    },
  };
}

export default defaults;
