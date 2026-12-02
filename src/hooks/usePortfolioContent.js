import {useEffect, useState} from "react";
import defaults, {normalizeContent} from "../content.js";
import { isStaticSite } from "../config/site.js";

export function usePortfolioContent() {
  const [content, setContent] = useState(() => normalizeContent(defaults));
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    // GitHub Pages serves the bundled public content without a dashboard API.
    if (isStaticSite) return;
    let active = true;
    let controller;

    async function refresh() {
      // Only the latest refresh may update the page after returning to the tab.
      controller?.abort();
      const request = new AbortController();
      controller = request;
      try {
        const response = await fetch("/api/content", {signal: request.signal});
        if (!response.ok) throw new Error("Could not load portfolio content");
        const next = normalizeContent(await response.json());
        if (!active || request.signal.aborted) return;
        setContent(next);
        setLoadError(false);
      } catch (error) {
        if (active && !request.signal.aborted && error.name !== "AbortError") setLoadError(true);
      }
    }

    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      controller?.abort();
      window.removeEventListener("focus", refresh);
    };
  }, []);

  return {content, loadError};
}
