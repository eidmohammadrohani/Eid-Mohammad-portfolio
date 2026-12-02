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
  try {
    return validatePreference(key, localStorage.getItem(key));
  } catch {
    return null;
  }
}

export function savePreference(key, value) {
  if (!validatePreference(key, value)) return;
  try {
    localStorage.setItem(key, value);
  } catch {
    // The current visit still works when browser storage is unavailable.
  }
}
