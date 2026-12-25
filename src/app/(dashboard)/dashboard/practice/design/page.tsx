import { Plus } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { serverClient } from "@/lib/orpc-server";
import { os_context } from "@/server/orpc";
import { ProblemList } from "./_components/problem-list";

export const metadata = {
  title: "System Design | RoundZero",
  description:
    "Architecture prompts with requirements, canvas workspace, and load checks.",
};

export default async function SystemDesignHubPage() {
  const context = await os_context({ headers: await headers() });

  if (!context.user) {
    redirect("/sign-in?error=session");
  }

  const problemsData = await serverClient.practice.getProblems({ limit: 12 });

  return (
    <div className="mx-auto w-full max-w-[1280px] space-y-6 px-5 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h1 className="text-[24px] font-medium leading-[1.15] tracking-[-0.03em] text-foreground sm:text-[28px]">
            System design
          </h1>
          <p className="text-[13.5px] text-muted-foreground">
            Architecture prompts with requirements, canvas workspace, and load
            checks.
          </p>
        </div>

        {context.user.role === "admin" && (
          <Link
            href="/admin/design-problems/new"
            className="btn-tactile-primary button-press-motion inline-flex h-8 w-fit items-center gap-1.5 rounded-[8px] ps-2.5 pe-3 text-[13px] font-medium whitespace-nowrap"
          >
            <Plus className="size-3.5" strokeWidth={2} />
            New problem
          </Link>
        )}
      </div>

      <ProblemList initialData={problemsData} />
    </div>
  );
}
