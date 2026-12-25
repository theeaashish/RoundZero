"use client";

import { FileText, Loader2, X } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";
import { ResumeUploader } from "@/components/file-uploader/uploader";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import type { CreateInterviewInput } from "./config";
import { ResumeSelectionDialog } from "./resume-selection-dialog";

interface ResumeSectionProps {
  form: UseFormReturn<CreateInterviewInput>;
  isParsing: boolean;
  hasValidResume: boolean;
  uploaderResetKey: number;
  selectedLibraryTitle: string | null;
  onUploadComplete: (key: string, file: File) => void;
  onLibrarySelect: (resumeId: string, content: string, title: string) => void;
  onRemove: () => void;
}

export function ResumeSection({
  form,
  isParsing,
  hasValidResume,
  uploaderResetKey,
  selectedLibraryTitle,
  onUploadComplete,
  onLibrarySelect,
  onRemove,
}: ResumeSectionProps) {
  return (
    <section aria-labelledby="resume-section-heading" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2
            id="resume-section-heading"
            className="text-[13px] font-medium text-foreground"
          >
            Resume
          </h2>
        </div>

        <ResumeSelectionDialog
          onSelect={onLibrarySelect}
          triggerLabel={selectedLibraryTitle ? "Change resume" : "Choose saved"}
        />
      </div>

      <FormField
        control={form.control}
        name="resumeText"
        render={({ field }) => (
          <FormItem className="space-y-2.5">
            <FormControl>
              <div className="space-y-2.5">
                {selectedLibraryTitle ? (
                  <div className="flex items-center justify-between gap-3 rounded-[12px] border border-black/[0.09] bg-card px-4 py-3.5 dark:border-white/[0.11]">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-[#f4f4f2] text-foreground/80 dark:bg-[#1f1f1f] dark:text-neutral-200">
                        <FileText className="size-4" strokeWidth={1.65} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-medium text-foreground">
                          {selectedLibraryTitle}
                        </p>
                        <p className="flex flex-wrap items-center gap-x-1.5 text-[12px] tabular-nums text-muted-foreground">
                          {!isParsing && hasValidResume ? (
                            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                              <span
                                aria-hidden="true"
                                className="size-1.5 rounded-full bg-emerald-500"
                              />
                              Ready
                            </span>
                          ) : (
                            <span>Saved library</span>
                          )}
                          {field.value && !isParsing && (
                            <>
                              <span>·</span>
                              <span>
                                {field.value.length.toLocaleString()} chars
                              </span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-label="Remove selected resume"
                      onClick={onRemove}
                      className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
                    >
                      <X className="size-4" strokeWidth={1.75} />
                    </button>
                  </div>
                ) : (
                  <ResumeUploader
                    key={uploaderResetKey}
                    compact
                    onUploadComplete={onUploadComplete}
                    onRemove={onRemove}
                  />
                )}

                {isParsing && (
                  <div className="flex items-center gap-2.5 rounded-[10px] bg-[#f4f4f2] px-3.5 py-2.5 text-[12.5px] text-muted-foreground dark:bg-[#171717]">
                    <Loader2
                      className="size-3.5 shrink-0 animate-spin text-[#155dfc] dark:text-[#60a5fa]"
                      strokeWidth={1.85}
                    />
                    <span>Extracting text from your resume...</span>
                  </div>
                )}

                {hasValidResume && !isParsing && !selectedLibraryTitle && (
                  <div className="flex items-center justify-between gap-2 px-1 text-[12px]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-emerald-500"
                      />
                      Ready
                    </span>
                    <span className="tabular-nums text-muted-foreground">
                      {field.value.length.toLocaleString()} chars extracted
                    </span>
                  </div>
                )}
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </section>
  );
}
