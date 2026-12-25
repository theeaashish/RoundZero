"use client";

import { LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ModeToggle } from "@/components/ui/theme-toggle";
import { useSignOut } from "@/hooks/use-signout";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { RoundZeroLogo } from "./brand-mark";
import { DitherAvatar } from "./dither-avatar";
import { UserMenu } from "./user-menu";

const NAV_LINKS = [
  { href: "/#modes", label: "Modes" },
  { href: "/#scorecard", label: "Scorecard" },
  { href: "/#features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
] as const;

export function Navbar({ overlay = true }: { overlay?: boolean }) {
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const signOut = useSignOut();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b transition-colors duration-150",
        scrolled || !overlay
          ? "border-black/[0.07] bg-white/95 backdrop-blur-sm dark:border-white/[0.08] dark:bg-[#0a0a0a]/95"
          : "border-transparent bg-white dark:bg-[#0a0a0a]",
      )}
    >
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-14 w-full max-w-[1160px] items-center justify-between gap-6 px-4 sm:px-6"
      >
        <div className="flex items-center gap-7">
          <Link
            href="/"
            aria-label="RoundZero home"
            className="inline-flex shrink-0 items-center rounded-md py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
          >
            <RoundZeroLogo />
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "inline-flex h-8 items-center rounded-md px-2.5 text-[13.5px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500",
                    isActive
                      ? "bg-black/[0.05] text-neutral-950 dark:bg-white/[0.08] dark:text-white"
                      : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-neutral-100",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 md:flex">
            <ModeToggle />
            {session ? (
              <>
                <UserMenu />
                <Link
                  href="/dashboard"
                  className="btn-tactile-primary button-press-motion inline-flex h-8 items-center rounded-lg px-3 text-[13px] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
                >
                  Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="inline-flex h-8 items-center rounded-lg px-3 text-[13px] font-medium whitespace-nowrap text-neutral-700 transition-colors hover:bg-black/[0.04] hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 dark:text-neutral-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                >
                  Sign in
                </Link>
                <Link
                  href="/dashboard"
                  className="btn-tactile-primary button-press-motion inline-flex h-8 items-center rounded-lg px-3 text-[13px] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
                >
                  Start practicing
                </Link>
              </>
            )}
          </div>

          <div className="md:hidden">
            <ModeToggle />
          </div>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild className="md:hidden">
              <button
                type="button"
                aria-label="Open navigation menu"
                className="inline-flex size-8 items-center justify-center rounded-md text-neutral-600 transition-colors hover:bg-black/[0.04] hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 dark:text-neutral-300 dark:hover:bg-white/[0.06]"
              >
                <Menu className="size-4.5" strokeWidth={1.85} />
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex w-76 flex-col overscroll-contain border-black/[0.07] bg-white p-5 dark:border-white/[0.08] dark:bg-[#111111]"
            >
              <SheetHeader className="p-0 text-left">
                <SheetTitle>
                  <RoundZeroLogo />
                </SheetTitle>
                <SheetDescription className="sr-only">
                  Site navigation
                </SheetDescription>
              </SheetHeader>

              <nav
                aria-label="Mobile navigation"
                className="mt-7 flex flex-col gap-0.5"
              >
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center rounded-lg px-3 py-2.5 text-[14px] font-medium transition-colors",
                      pathname === item.href
                        ? "bg-black/[0.05] text-neutral-950 dark:bg-white/[0.08] dark:text-white"
                        : "text-neutral-600 hover:bg-black/[0.04] hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-white/[0.06] dark:hover:text-white",
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              <div className="mt-auto flex flex-col gap-3 border-t border-black/[0.06] pt-5 dark:border-white/[0.08]">
                {session ? (
                  <>
                    <div className="flex items-center gap-3 rounded-xl bg-[#f5f5f4] p-2.5 dark:bg-[#1b1b1b]">
                      {session.user.image ? (
                        <Avatar className="size-8 shrink-0">
                          <AvatarImage
                            src={session.user.image}
                            alt={session.user.name || "User"}
                          />
                        </Avatar>
                      ) : (
                        <DitherAvatar
                          seed={
                            session.user.email || session.user.id || "roundzero"
                          }
                          size={32}
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-neutral-900 dark:text-neutral-100">
                          {session.user.name}
                        </p>
                        <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                          {session.user.email}
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="btn-tactile-primary button-press-motion inline-flex h-9 w-full items-center justify-center rounded-lg text-[13.5px] font-medium"
                    >
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        signOut();
                      }}
                      className="btn-tactile-outline button-press-motion inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg text-[13.5px] font-medium text-red-600 dark:text-red-400"
                    >
                      <LogOut className="size-3.5" strokeWidth={1.8} />
                      <span>Log out</span>
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="btn-tactile-primary button-press-motion inline-flex h-9 w-full items-center justify-center rounded-lg text-[13.5px] font-medium"
                    >
                      Start practicing
                    </Link>
                    <Link
                      href="/sign-in"
                      onClick={() => setMobileOpen(false)}
                      className="btn-tactile-outline button-press-motion inline-flex h-9 w-full items-center justify-center rounded-lg text-[13.5px] font-medium"
                    >
                      Sign in
                    </Link>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
