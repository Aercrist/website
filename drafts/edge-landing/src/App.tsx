import { useCallback, useState } from "react";
import { CapabilitiesGrid } from "./components/CapabilitiesGrid";
import { CommercialModel } from "./components/CommercialModel";
import { ConstraintExplorer } from "./components/ConstraintExplorer";
import { ContactSection } from "./components/ContactSection";
import { FaqSection } from "./components/FaqSection";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { Navbar } from "./components/Navbar";
import { WorkflowSteps } from "./components/WorkflowSteps";
import type { OrgType } from "./lib/submit";

export function App() {
  const [orgType, setOrgType] = useState<OrgType | "">("");

  /* "Investor Deck" anywhere on the page: preselect Investor in the form and take the visitor there. */
  const requestInvestorDeck = useCallback(() => {
    setOrgType("Investor");
    document.getElementById("contact")?.scrollIntoView({ block: "start" });
  }, []);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Navbar onInvestorDeck={requestInvestorDeck} />
      <main id="main">
        <Hero />
        <CapabilitiesGrid />
        <WorkflowSteps />
        <CommercialModel onInvestorDeck={requestInvestorDeck} />
        <ConstraintExplorer />
        <FaqSection />
        <ContactSection orgType={orgType} onOrgTypeChange={setOrgType} />
      </main>
      <Footer />
    </>
  );
}
