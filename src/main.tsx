// Page-wide styles load first, so every section's stylesheet comes after
// them.
import "./styles/shadcn.css";
import "./styles/global.css";
import { StrictMode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { VercelTelemetry } from "./components/VercelTelemetry";
import {
  isHistoryLoad,
  rememberHomeScroll,
  restoreHomeScroll,
  returnSection,
} from "./lib/home-return";
import { startReveal } from "./lib/reveal";

const root = createRoot(document.getElementById("root")!);
const render = () =>
  root.render(
    <StrictMode>
      <App />
      <VercelTelemetry />
    </StrictMode>,
  );

rememberHomeScroll();
const section = returnSection();
if (section || isHistoryLoad()) {
  // Coming back from another page: no intro, and the page opens exactly
  // where it was left.
  document.documentElement.classList.add("home-return");
  flushSync(render);
  restoreHomeScroll(section);
} else {
  render();
}
startReveal();
