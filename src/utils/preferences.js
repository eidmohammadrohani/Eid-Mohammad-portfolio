export const LANGUAGE_KEY = "eid-language";
export const THEME_KEY = "eid-theme";

const options = {
  [LANGUAGE_KEY]: ["en", "ps"],
  [THEME_KEY]: ["light", "dark"],
};

export function validatePreference(key, value) {
  return options[key]?.includes(value) ? value : null;
}

export function readPreference(key) {
  if (typeof window === "undefined") return null;
  try {
    return validatePreference(key, window.localStorage.getItem(key));
  } catch {
    return null;
  }
}

export function initialPreference(key) {
  // The first browser render must match the generated HTML before applying choices.
  if (globalThis.document?.getElementById("root")?.dataset.prerendered === "true") return null;
  return readPreference(key);
}

export function savePreference(key, value) {
  if (typeof window === "undefined" || !validatePreference(key, value)) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // The current visit still works when browser storage is unavailable.
  }
}
