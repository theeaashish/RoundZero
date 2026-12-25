"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  CommandPalette,
  CommandPaletteTrigger,
} from "@/components/command-palette";
import { useSidebar } from "@/components/ui/sidebar";
import { ModeToggle } from "@/components/ui/theme-toggle";
import { authClient } from "@/lib/auth-client";

function RoundedSidebarGlyph() {
  return (
    <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className="size-4">
      <rect
        x="2"
        y="3"
        width="14"
        height="12"
        rx="3.2"
        stroke="currentColor"
        strokeWidth="1.45"
      />
      <path
        d="M6.75 3.75v10.5"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
    </svg>
  );
}

const PAGE_TITLES: Array<{ match: (path: string) => boolean; label: string }> =
  [
    { match: (p) => p === "/dashboard", label: "Overview" },
    { match: (p) => p === "/dashboard/interview", label: "History" },
    {
      match: (p) =>
        p.startsWith("/dashboard/interview/") && p.endsWith("/report"),
      label: "Interview report",
    },
    { match: (p) => p.startsWith("/dashboard/analytics"), label: "Analytics" },
    {
      match: (p) => p.startsWith("/dashboard/practice/design"),
      label: "System design",
    },
    { match: (p) => p.startsWith("/dashboard/billing"), label: "Billing" },
    { match: (p) => p.startsWith("/dashboard/settings"), label: "Settings" },
    {
      match: (p) => p.startsWith("/admin/design-problems"),
      label: "Problem generator",
    },
  ];

export function DashboardHeader() {
  const pathname = usePathname();
  const { toggleSidebar, isMobile, open, openMobile } = useSidebar();
  const { data: session } = authClient.useSession();
  const [searchOpen, setSearchOpen] = useState(false);

  if (
    pathname === "/dashboard/interview/create" ||
    /^\/dashboard\/interview\/[^/]+$/.test(pathname ?? "") ||
    pathname?.endsWith("/arena")
  ) {
    return null;
  }

  const currentTitle =
    PAGE_TITLES.find((item) => item.match(pathname ?? ""))?.label ??
    "RoundZero";
  const isAdmin = session?.user?.role === "admin";

  return (
    <>
      <header className="flex h-12 shrink-0 items-center gap-3 border-b border-border/60 bg-background px-4 sm:px-5">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
          aria-expanded={isMobile ? openMobile : open}
          className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:bg-white/[0.07]"
        >
          <RoundedSidebarGlyph />
        </button>

        <span className="min-w-0 truncate text-[13.5px] font-medium text-foreground">
          {currentTitle}
        </span>

        <div className="ms-auto flex shrink-0 items-center gap-2">
          <CommandPaletteTrigger onClick={() => setSearchOpen(true)} />
          <ModeToggle className="size-8 rounded-[9px] hover:bg-black/[0.045] dark:hover:bg-white/[0.07]" />
        </div>
      </header>

      <CommandPalette
        open={searchOpen}
        onOpenChange={setSearchOpen}
        isAdmin={isAdmin}
      />
    </>
  );
}
