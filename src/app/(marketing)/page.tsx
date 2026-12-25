import { ClosingCta } from "./_components/closing-cta";
import { FaqSection } from "./_components/faq-section";
import { FeaturesBento } from "./_components/features-bento";
import { Footer } from "./_components/footer";
import { Hero } from "./_components/hero";
import { ModeCardsSection } from "./_components/mode-cards-section";
import { Navbar } from "./_components/navbar";
import { PipelineSection } from "./_components/pipeline-section";
import { Pricing } from "./_components/pricing";
import { ScorecardSection } from "./_components/scorecard-section";

export const metadata = {
  title: "RoundZero — Practice interviews like the real loop",
  description:
    "Full-duplex voice mock interviews with live barge-in, resume-grounded follow-ups, STAR scorecards, and an interactive system design arena.",
};

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-white font-sans text-neutral-900 dark:bg-[#0a0a0a] dark:text-neutral-50">
      <Navbar overlay />
      <main className="flex-1">
        <Hero />
        <ModeCardsSection />
        <ScorecardSection />
        <FeaturesBento />
        <PipelineSection />
        <Pricing />
        <FaqSection />
        <ClosingCta />
      </main>
      <Footer />
    </div>
  );
}
