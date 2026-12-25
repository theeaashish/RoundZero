import { PricingSection } from "@/components/pricing-section";

export function Pricing() {
  return (
    <section
      id="pricing"
      aria-label="Pricing"
      className="bg-white py-16 sm:py-24 dark:bg-[#0a0a0a]"
    >
      <div className="mx-auto w-full max-w-[1060px] px-4 sm:px-6">
        <PricingSection />
      </div>
    </section>
  );
}
