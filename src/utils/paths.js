/** Prefix app-owned assets and routes; leave external links and fragments alone. */
export function withBasePath(path, basePath = "/") {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  const base = `/${basePath.split("/").filter(Boolean).join("/")}`;
  return `${base === "/" ? "" : base}${path}`;
}
