import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { serverClient } from "@/lib/orpc-server";
import { os_context } from "@/server/orpc";
import ArenaCanvas from "./_components/arena-canvas";

export default async function ArenaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const context = await os_context({ headers: await headers() });

  if (!context.user) {
    redirect("/sign-in?error=session");
  }

  const { id } = await params;

  const problem = await serverClient.practice
    .getProblem({ id })
    .catch(() => null);
  if (!problem) {
    notFound();
  }

  return (
    <div className="flex min-h-0 flex-1 w-full flex-col overflow-hidden">
      <ArenaCanvas
        problemId={id}
        problem={{
          title: problem.title,
          description: problem.description,
          complexity: problem.complexity,
          functionalReqs: problem.functionalReqs,
          nonFunctionalReqs: problem.nonFunctionalReqs,
          estimatedDurationMinutes: problem.estimatedDurationMinutes,
        }}
      />
    </div>
  );
}
