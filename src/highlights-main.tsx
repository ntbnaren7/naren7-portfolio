import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { startReveal } from "./lib/reveal";
import { PortfolioSubpage } from "./components/PortfolioSubpage";
import { VercelTelemetry } from "./components/VercelTelemetry";
import { HighlightsSection } from "./components/sections/HighlightsSection";
// The light theme's overrides load after every section's styles.
import "./styles/light.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PortfolioSubpage
      label={<h1>Highlights</h1>}
      backHref="/?return=highlights"
      backLabel="Back to highlights"
    >
      <HighlightsSection archive />
    </PortfolioSubpage>
    <VercelTelemetry />
  </StrictMode>,
);
startReveal();
