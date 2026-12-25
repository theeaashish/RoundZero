"use client";

import { ArrowUpRight, Briefcase, Code2, Network, Users } from "lucide-react";
import Link from "next/link";

interface QuickAction {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  href: string;
}

const DEFAULT_ACTIONS: QuickAction[] = [
  {
    title: "Custom interview",
    description: "Company & job description",
    icon: Briefcase,
    href: "/dashboard/interview/create",
  },
  {
    title: "Behavioral",
    description: "STAR method & leadership",
    icon: Users,
    href: "/dashboard/interview/create?type=behavioral",
  },
  {
    title: "Technical",
    description: "Coding & problem solving",
    icon: Code2,
    href: "/dashboard/interview/create?type=coding",
  },
  {
    title: "System design",
    description: "Architecture & load checks",
    icon: Network,
    href: "/dashboard/practice/design",
  },
];

export function QuickStart({
  actions = DEFAULT_ACTIONS,
}: {
  actions?: QuickAction[];
}) {
  return (
    <section aria-labelledby="quick-start-heading" className="space-y-3">
      <div className="flex items-center justify-between">
        <h2
          id="quick-start-heading"
          className="text-[14px] font-medium text-foreground"
        >
          Start a session
        </h2>
        <Link
          href="/dashboard/interview/create"
          className="text-[12.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          All formats
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.title}
              href={action.href}
              className="group relative flex flex-col rounded-[14px] bg-secondary p-3 transition-colors duration-150 hover:bg-muted sm:p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:bg-card dark:hover:bg-secondary"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-white text-foreground/80 transition-colors group-hover:text-primary dark:bg-[#222222] dark:text-neutral-200 dark:group-hover:text-[#60a5fa]">
                  <Icon className="size-4" strokeWidth={1.65} />
                </span>
                <ArrowUpRight
                  className="size-4 shrink-0 text-muted-foreground/70 transition-[color,translate] duration-150 group-hover:text-foreground motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                  strokeWidth={1.65}
                />
              </div>

              <div className="mt-3 space-y-0.5 sm:mt-5">
                <p className="text-[14px] font-medium tracking-[-0.01em] text-foreground">
                  {action.title}
                </p>
                <p className="text-[12.5px] text-muted-foreground">
                  {action.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
