import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { startReveal } from "./lib/reveal";
import { PortfolioSubpage } from "./components/PortfolioSubpage";
import { VercelTelemetry } from "./components/VercelTelemetry";
import { HackathonsSection } from "./components/sections/HackathonsSection";
// The light theme's overrides load after every section's styles.
import "./styles/light.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PortfolioSubpage
      label={<h1>Hackathons</h1>}
      backHref="/?return=hackathons"
    >
      <HackathonsSection archive />
    </PortfolioSubpage>
    <VercelTelemetry />
  </StrictMode>,
);
startReveal();
