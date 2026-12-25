"use client";

import { pdf } from "@react-pdf/renderer";
import { Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { CategoryScores } from "@/server/routers/interview/schemas";
import { InterviewReportPDF } from "./pdf-report";

interface PDFDownloadButtonProps {
  interview: {
    jobTitle: string;
    startedAt: Date;
  };
  report: {
    summary: string;
    overallScore: number;
    categoryScores: CategoryScores;
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
  };
}

function buildSafeFileName(jobTitle: string): string {
  const slug = jobTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `interview-report-${slug || "session"}.pdf`;
}

async function exportReportPdf(
  interview: PDFDownloadButtonProps["interview"],
  report: PDFDownloadButtonProps["report"],
): Promise<void> {
  const blob = await pdf(
    <InterviewReportPDF
      report={report}
      jobTitle={interview.jobTitle}
      interviewDate={interview.startedAt}
    />,
  ).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = buildSafeFileName(interview.jobTitle);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function PDFDownloadButton({
  interview,
  report,
}: PDFDownloadButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleDownload = async () => {
    if (isExporting) return;
    setIsExporting(true);
    await exportReportPdf(interview, report).then(
      () => undefined,
      (error: unknown) => {
        console.error("[Interview Report] PDF export failed:", error);
        toast.error("Could not export PDF. Please try again.");
      },
    );
    setIsExporting(false);
  };

  return (
    <button
      type="button"
      onClick={() => void handleDownload()}
      disabled={isExporting}
      className="btn-tactile-outline button-press-motion inline-flex h-8.5 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium disabled:cursor-not-allowed"
    >
      {isExporting ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <Download className="size-3.5 text-muted-foreground" />
      )}
      Export PDF
    </button>
  );
}
