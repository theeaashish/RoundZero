import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function ClosingCta() {
  return (
    <section
      aria-labelledby="closing-cta-heading"
      className="bg-white pt-6 pb-16 sm:pt-8 sm:pb-24 dark:bg-[#0a0a0a]"
    >
      <div className="mx-auto w-full max-w-[1060px] px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-[24px] bg-[#121212] px-6 py-16 text-center text-white sm:px-12 sm:py-22 dark:bg-[#151515] dark:ring-1 dark:ring-white/[0.08]">
          {/* Subtle concentric target motif echoing the hero */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 select-none"
          >
            <div className="relative flex size-[360px] items-center justify-center sm:size-[480px]">
              <span className="absolute inset-0 rounded-full border border-white/[0.05]" />
              <span className="absolute inset-16 rounded-full border border-white/[0.04]" />
              <span className="absolute inset-32 rounded-full border border-white/[0.035]" />
            </div>
          </div>

          <div className="relative z-10">
            <h2
              id="closing-cta-heading"
              className="mx-auto max-w-xl text-balance font-medium tracking-[-0.03em] leading-[1.12] text-[clamp(1.625rem,1.1rem+1.8vw,2.375rem)] text-white"
            >
              Run your first mock loop in minutes.
            </h2>
            <p className="mx-auto mt-3.5 max-w-[46ch] text-pretty text-[15px] leading-[1.58] text-neutral-400 sm:text-[16px]">
              Upload your resume, speak through realistic follow-ups, and leave
              with a STAR scorecard you can act on.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
              <Link
                href="/dashboard/interview/create"
                className="btn-tactile-primary button-press-motion inline-flex h-9.5 items-center gap-1.5 rounded-[10px] px-4 text-[13.5px] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 sm:h-9"
              >
                <span>Start practicing</span>
                <ArrowRight className="size-3.5 shrink-0" strokeWidth={2} />
              </Link>
              <Link
                href="/pricing"
                className="button-press-motion inline-flex h-9.5 items-center gap-1.5 rounded-[10px] border border-white/[0.14] bg-white/[0.04] px-4 text-[13.5px] font-medium whitespace-nowrap text-neutral-100 transition-colors hover:bg-white/[0.09] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-9"
              >
                <span>View pricing</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
