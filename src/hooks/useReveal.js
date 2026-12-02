import {useEffect} from "react";
import {watchMediaQuery} from "../utils/browser.js";

export function useReveal(rootRef, dependencies = []) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver !== "function") return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer;
    const reveal = () => {
      observer?.disconnect();
      if (preference.matches) {
        root.classList.remove("motion-ready");
        return;
      }
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        }
      }, {threshold: 0, rootMargin: "0px 0px -24px 0px"});
      root.classList.add("motion-ready");
      root.querySelectorAll("[data-reveal]:not(.is-revealed)").forEach((element) => {
        observer.observe(element);
      });
    };
    reveal();
    const stopWatching = watchMediaQuery(preference, reveal);
    return () => {
      observer?.disconnect();
      stopWatching();
      root.classList.remove("motion-ready");
    };
  }, [rootRef, ...dependencies]);
}
