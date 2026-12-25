"use client";

import type { InferRouterOutputs } from "@orpc/server";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AppRouter } from "@/server/routers/app";
import { InterviewList } from "./interview-list";
import { SystemDesignHistoryList } from "./system-design-history-list";

type HistoryOutputs = InferRouterOutputs<AppRouter>;

export function HistoryWorkspace({
  initialInterviews,
  initialAttempts,
}: {
  initialInterviews: HistoryOutputs["interview"]["list"];
  initialAttempts: HistoryOutputs["practice"]["listAttempts"];
}) {
  return (
    <Tabs defaultValue="interviews" className="gap-3">
      <TabsList aria-label="History view">
        <TabsTrigger value="interviews">Interviews</TabsTrigger>
        <TabsTrigger value="design">System design</TabsTrigger>
      </TabsList>
      <TabsContent
        value="interviews"
        forceMount
        className="data-[state=inactive]:hidden"
      >
        <InterviewList initialData={initialInterviews} />
      </TabsContent>
      <TabsContent
        value="design"
        forceMount
        className="data-[state=inactive]:hidden"
      >
        <SystemDesignHistoryList initialData={initialAttempts} />
      </TabsContent>
    </Tabs>
  );
}
