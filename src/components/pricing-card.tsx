import type React from "react";
import { cn } from "@/lib/utils";

function Card({
  className,
  isPopular,
  ...props
}: React.ComponentProps<"div"> & {
  isPopular?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative flex w-full max-w-md flex-col rounded-[22px] p-1.5",
        isPopular
          ? "bg-[#141414] text-neutral-50 dark:bg-[#1c1c1c] dark:ring-1 dark:ring-white/[0.1]"
          : "bg-[#f5f5f4] text-neutral-900 dark:bg-[#141414] dark:text-neutral-50",
        className,
      )}
      {...props}
    />
  );
}

function Header({
  className,
  children,
  isPopular,
  ...props
}: React.ComponentProps<"div"> & {
  isPopular?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative rounded-[16px] p-6",
        isPopular
          ? "bg-[#1f1f1f] dark:bg-[#242424]"
          : "bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:bg-[#1b1b1b] dark:shadow-none",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

function Plan({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mb-4 flex items-center justify-between gap-2", className)}
      {...props}
    />
  );
}

function Description({
  className,
  isPopular,
  ...props
}: React.ComponentProps<"p"> & {
  isPopular?: boolean;
}) {
  return (
    <p
      className={cn(
        "text-[13.5px] leading-[1.55]",
        isPopular
          ? "text-neutral-400"
          : "text-neutral-500 dark:text-neutral-400",
        className,
      )}
      {...props}
    />
  );
}

function PlanName({
  className,
  isPopular,
  ...props
}: React.ComponentProps<"div"> & {
  isPopular?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 text-[15px] font-semibold tracking-[-0.015em]",
        isPopular ? "text-white" : "text-neutral-900 dark:text-neutral-100",
        className,
      )}
      {...props}
    />
  );
}

function Badge({
  className,
  isPopular,
  ...props
}: React.ComponentProps<"span"> & {
  isPopular?: boolean;
}) {
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
        isPopular
          ? "bg-white/[0.12] text-neutral-100"
          : "bg-accent-50 text-accent-700 dark:bg-accent-950/60 dark:text-accent-300",
        className,
      )}
      {...props}
    />
  );
}

function Price({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mb-5 flex items-baseline gap-1", className)}
      {...props}
    />
  );
}

function MainPrice({
  className,
  isPopular,
  ...props
}: React.ComponentProps<"span"> & {
  isPopular?: boolean;
}) {
  return (
    <span
      className={cn(
        "text-[36px] font-medium leading-none tracking-[-0.04em] tabular-nums",
        isPopular ? "text-white" : "text-neutral-950 dark:text-neutral-50",
        className,
      )}
      {...props}
    />
  );
}

function Period({
  className,
  isPopular,
  ...props
}: React.ComponentProps<"span"> & {
  isPopular?: boolean;
}) {
  return (
    <span
      className={cn(
        "text-[13.5px] font-medium",
        isPopular
          ? "text-neutral-400"
          : "text-neutral-500 dark:text-neutral-400",
        className,
      )}
      {...props}
    />
  );
}

function OriginalPrice({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "ms-auto me-1 text-sm text-neutral-400 line-through tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

function Body({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex-1 space-y-5 p-5", className)} {...props} />;
}

function List({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul className={cn("space-y-3", className)} {...props} />;
}

function ListItem({
  className,
  isPopular,
  ...props
}: React.ComponentProps<"li"> & {
  isPopular?: boolean;
}) {
  return (
    <li
      className={cn(
        "flex items-start gap-2.5 text-[13.5px] leading-[1.45]",
        isPopular
          ? "text-neutral-200"
          : "text-neutral-700 dark:text-neutral-300",
        className,
      )}
      {...props}
    />
  );
}

function Separator({
  children = "Upgrade to access",
  className,
  ...props
}: React.ComponentProps<"div"> & {
  children?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 text-xs text-neutral-600 dark:text-neutral-400",
        className,
      )}
      {...props}
    >
      <span className="h-px flex-1 bg-black/[0.06] dark:bg-white/[0.07]" />
      <span className="shrink-0">{children}</span>
      <span className="h-px flex-1 bg-black/[0.06] dark:bg-white/[0.07]" />
    </div>
  );
}

export {
  Card,
  Header,
  Description,
  Plan,
  PlanName,
  Badge,
  Price,
  MainPrice,
  Period,
  OriginalPrice,
  Body,
  List,
  ListItem,
  Separator,
};
