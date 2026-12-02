import {useEffect, useRef, useState} from "react";
import {watchMediaQuery} from "../utils/browser.js";

export const SECTION_IDS = ["home", "work", "about", "skills", "contact"];

export function useActiveSection() {
  const [activeSection, setActiveSection] = useState("home");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const updateNavigation = () => {
      frame = 0;
      let current = "home";
      for (const id of SECTION_IDS) {
        if (document.getElementById(id)?.getBoundingClientRect().top <= 140) current = id;
      }
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 8) current = "contact";
      setActiveSection(current);
      setScrolled(window.scrollY > 20);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(updateNavigation);
    };
    updateNavigation();
    window.addEventListener("scroll", onScroll, {passive: true});
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return {activeSection, scrolled};
}

export function useMobileMenu() {
  const [menu, setMenu] = useState(false);
  const menuButton = useRef(null);

  useEffect(() => {
    if (!menu) return;
    const escape = (event) => {
      if (event.key === "Escape") {
        setMenu(false);
        menuButton.current?.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 761px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMenu(false);
    };
    closeOnDesktop();
    const stopWatching = watchMediaQuery(desktop, closeOnDesktop);
    window.addEventListener("keydown", escape);
    return () => {
      stopWatching();
      window.removeEventListener("keydown", escape);
    };
  }, [menu]);

  return {menu, setMenu, menuButton};
}
