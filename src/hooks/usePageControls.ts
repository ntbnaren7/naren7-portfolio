import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { transitionTheme } from "../lib/theme-transition";

/**
 * The controls every page shares, the home page and each subpage alike: the
 * light/dark theme (saved, and crossfaded when it changes), ⌘K for the command
 * menu, and whether the command menu and the resume are open.
 */
export function usePageControls() {
  const [commandsOpen, setCommandsOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [light, setLight] = useState(() => {
    try {
      return localStorage.getItem("portfolio-theme") === "light";
    } catch {
      return false;
    }
  });

  const switching = useRef(false);
  const toggleTheme = () => {
    // Ignore repeat clicks until the crossfade has finished.
    if (switching.current) return;
    switching.current = true;
    window.setTimeout(() => {
      switching.current = false;
    }, 700);

    const nextLight = !light;
    transitionTheme(() => {
      document.documentElement.dataset.theme = nextLight ? "light" : "dark";
      flushSync(() => setLight(nextLight));
    });
  };

  useEffect(() => {
    const theme = light ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", light ? "#ffffff" : "#000000");
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      /* Theme still works without storage. */
    }
  }, [light]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandsOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return {
    light,
    toggleTheme,
    commandsOpen,
    openCommands: () => setCommandsOpen(true),
    closeCommands: () => setCommandsOpen(false),
    resumeOpen,
    openResume: () => setResumeOpen(true),
    closeResume: () => setResumeOpen(false),
  };
}
