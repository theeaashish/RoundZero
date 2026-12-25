import Link from "next/link";
import type { ReactNode } from "react";
import { RoundZeroLogoIcon } from "@/app/(marketing)/_components/brand-mark";
import { ModeToggle } from "@/components/ui/theme-toggle";
import { AuthShowcase } from "./_components/auth-showcase";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh w-full bg-background text-foreground antialiased lg:h-dvh lg:grid-cols-2 lg:overflow-hidden">
      {/* Left 50%: calm sign-in column */}
      <div className="flex min-h-dvh flex-col justify-between px-6 py-5 sm:px-10 sm:py-6 lg:h-full lg:min-h-0 lg:overflow-y-auto">
        <header className="flex shrink-0 items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-[8px] px-1.5 py-1 transition-colors hover:bg-black/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:bg-white/[0.06]"
            aria-label="RoundZero home"
          >
            <RoundZeroLogoIcon className="size-6 shrink-0 rounded-[6px]" />
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-foreground">
              RoundZero
            </span>
          </Link>
          <ModeToggle className="size-8 rounded-[9px] hover:bg-black/[0.045] dark:hover:bg-white/[0.07]" />
        </header>

        <main className="my-auto flex w-full flex-col items-center justify-center py-10 lg:py-6">
          {children}
        </main>

        <footer className="flex shrink-0 items-center justify-between gap-4 text-[12px] text-muted-foreground">
          <p>© {new Date().getFullYear()} RoundZero</p>
          <div className="flex items-center gap-4">
            <Link
              href="/pricing"
              className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Pricing
            </Link>
            <Link
              href="/"
              className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Overview
            </Link>
          </div>
        </footer>
      </div>

      {/* Right 50%: inset dithered RoundZero live loop showcase */}
      <div className="relative hidden h-full min-h-0 p-3 lg:block">
        <AuthShowcase />
      </div>
    </div>
  );
}
