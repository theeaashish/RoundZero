import { ShieldCheck } from "lucide-react";
import { PricingSection } from "@/components/pricing-section";
import { Footer } from "../_components/footer";
import { Navbar } from "../_components/navbar";

export const metadata = {
  title: "Pricing — RoundZero",
  description:
    "Simple monthly pricing for AI mock interviews, STAR scorecards, and the system design arena.",
};

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white font-sans text-neutral-900 dark:bg-[#0a0a0a] dark:text-neutral-50">
      <Navbar overlay={false} />

      <main className="flex-1 pt-16 pb-24 sm:pt-20 sm:pb-28">
        <div className="mx-auto max-w-[1060px] px-4 sm:px-6">
          <PricingSection />

          <div className="mt-14 flex flex-col items-center justify-center gap-3 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-black/[0.06] bg-[#f5f5f4] px-3.5 py-1.5 text-xs font-medium text-neutral-600 dark:border-white/[0.08] dark:bg-[#141414] dark:text-neutral-300">
              <ShieldCheck
                className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                strokeWidth={1.85}
              />
              <span>Secure checkout and billing powered by Stripe</span>
            </div>
            <p className="text-[13.5px] text-neutral-500 dark:text-neutral-400">
              Upgrade, downgrade, or cancel anytime from your billing dashboard.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
