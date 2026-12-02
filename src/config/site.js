import { withBasePath } from "../utils/paths.js";

export const isStaticSite = import.meta.env.VITE_STATIC_SITE === "true";
export const sitePath = (path) => withBasePath(path, import.meta.env.BASE_URL);
