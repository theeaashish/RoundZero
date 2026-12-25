import Link from "next/link";
import { RoundZeroLogo } from "./brand-mark";

interface FooterLink {
  label: string;
  href: string;
}

interface FooterGroup {
  heading: string;
  links: readonly FooterLink[];
}

const FOOTER_GROUPS: readonly FooterGroup[] = [
  {
    heading: "Product",
    links: [
      { label: "Practice modes", href: "/#modes" },
      { label: "Scorecard", href: "/#scorecard" },
      { label: "Features", href: "/#features" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    heading: "Workspace",
    links: [
      { label: "Dashboard", href: "/dashboard" },
      { label: "New interview", href: "/dashboard/interview/create" },
      { label: "System design arena", href: "/dashboard/practice/design" },
      { label: "Analytics", href: "/dashboard/analytics" },
    ],
  },
  {
    heading: "Account",
    links: [
      { label: "Pricing", href: "/pricing" },
      { label: "Sign in", href: "/sign-in" },
      { label: "Billing", href: "/dashboard/billing" },
      { label: "Settings", href: "/dashboard/settings" },
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-black/[0.06] bg-[#fafafa] dark:border-white/[0.07] dark:bg-[#0d0d0d]">
      <div className="mx-auto w-full max-w-[1060px] px-4 pt-12 pb-10 sm:px-6 sm:pt-16 sm:pb-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] lg:gap-x-10">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Link
              href="/"
              aria-label="RoundZero home"
              className="-ms-1 inline-flex items-center rounded-lg p-1 transition-colors hover:bg-black/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 dark:hover:bg-white/[0.06]"
            >
              <RoundZeroLogo />
            </Link>

            <p className="mt-3 max-w-[28ch] text-pretty text-[13.5px] leading-[1.6] text-neutral-500 dark:text-neutral-400">
              Low-latency AI mock interviews with full-duplex voice,
              resume-grounded follow-ups, and system design load simulation.
            </p>
          </div>

          {FOOTER_GROUPS.map((group) => (
            <div key={group.heading} className="min-w-0">
              <h3 className="text-[12.5px] font-medium tracking-[-0.01em] text-neutral-900 dark:text-neutral-100">
                {group.heading}
              </h3>
              <ul className="mt-3.5 flex flex-col gap-2.5">
                {group.links.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="inline-block rounded-sm py-0.5 text-[13.5px] text-neutral-500 transition-colors hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 dark:text-neutral-400 dark:hover:text-neutral-100"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-black/[0.06] pt-6 text-xs text-neutral-600 sm:mt-14 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.07] dark:text-neutral-400">
          <p>© {new Date().getFullYear()} RoundZero</p>
          <p>Deepgram · Gemini · PostgreSQL · React Flow · Stripe</p>
        </div>
      </div>
    </footer>
  );
}
