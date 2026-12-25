"use client";

import { DashboardQueryError } from "@/components/dashboard-query-error";

export default function DashboardError({ retry }: { retry: () => void }) {
  return (
    <DashboardQueryError
      title="Could not load this page"
      onRetry={retry}
      className="mx-auto my-6 w-[calc(100%-2.5rem)] max-w-md"
    />
  );
}
