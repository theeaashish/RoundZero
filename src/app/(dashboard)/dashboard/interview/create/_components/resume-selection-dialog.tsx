"use client";

import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { FileText, FolderOpen } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DashboardQueryError } from "@/components/dashboard-query-error";
import { DashboardRowsSkeleton } from "@/components/dashboard-rows-skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { orpc } from "@/lib/orpc-client";

interface ResumeSelectionDialogProps {
  onSelect: (resumeId: string, content: string, title: string) => void;
  triggerLabel?: string;
}

export function ResumeSelectionDialog({
  onSelect,
  triggerLabel = "Choose from library",
}: ResumeSelectionDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const {
    data: resumes,
    isLoading,
    isLoadingError,
    isFetching,
    refetch,
  } = useQuery({
    ...orpc.resume.list.queryOptions({
      meta: { suppressErrorToast: true },
      input: {},
    }),
    enabled: isOpen,
  });

  const handleSelect = (resumeId: string, content: string, title: string) => {
    onSelect(resumeId, content, title);
    setIsOpen(false);
    toast.success("Resume attached");
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="btn-tactile-outline button-press-motion inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[12.5px] font-medium whitespace-nowrap"
        >
          <FolderOpen className="size-3.5" strokeWidth={1.7} />
          {triggerLabel}
        </button>
      </DialogTrigger>

      <DialogContent className="gap-0 overflow-hidden rounded-[16px] border-border/80 bg-popover p-0 sm:max-w-[460px]">
        <DialogHeader className="border-b border-border/60 px-5 py-4 text-start">
          <DialogTitle className="text-[15px] font-medium tracking-[-0.01em] text-foreground">
            Saved resumes
          </DialogTitle>
          <DialogDescription className="text-[12.5px] text-muted-foreground">
            Choose a resume to use in this interview.
          </DialogDescription>
        </DialogHeader>

        <div className="p-2.5">
          {isLoading ? (
            <DashboardRowsSkeleton label="Loading saved resumes…" />
          ) : isLoadingError ? (
            <DashboardQueryError
              title="Could not load saved resumes"
              onRetry={() => refetch()}
              retrying={isFetching}
              className="border-0"
            />
          ) : !resumes || resumes.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <p className="text-[13.5px] font-medium text-foreground">
                No saved resumes yet
              </p>
              <p className="mt-1 text-[12.5px] text-muted-foreground">
                Upload a PDF, DOCX, or TXT file to save it here.
              </p>
            </div>
          ) : (
            <ul className="cmdk-scroll max-h-[300px] space-y-0.5 overflow-y-auto overscroll-contain">
              {resumes.map((resume) => (
                <li key={resume.id}>
                  <button
                    type="button"
                    onClick={() =>
                      handleSelect(resume.id, resume.content, resume.title)
                    }
                    className="group flex w-full cursor-pointer items-center gap-3 rounded-[10px] px-3 py-2.5 text-start transition-colors hover:bg-black/[0.045] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:bg-white/[0.07]"
                  >
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-[#f5f5f4] text-foreground/75 transition-colors group-hover:text-foreground dark:bg-[#1f1f1f] dark:text-neutral-300">
                      <FileText className="size-4" strokeWidth={1.65} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-medium text-foreground">
                        {resume.title}
                      </p>
                      <p className="text-[12px] tabular-nums text-muted-foreground">
                        Updated{" "}
                        {format(new Date(resume.updatedAt), "MMM d, yyyy")}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
