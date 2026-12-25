"use client";

import { Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UpgradePlanDialog } from "@/components/upgrade-plan-dialog";
import type { AnalyticsData, Period } from "../_hooks/use-analytics";

interface ExportButtonProps {
  data?: AnalyticsData;
  isLoading: boolean;
  period: Period;
  canExport: boolean;
}

const getPeriodLabel = (period: Period) => {
  switch (period) {
    case "7d":
      return "Last 7 Days";
    case "30d":
      return "Last 30 Days";
    case "90d":
      return "Last 90 Days";
    case "all":
      return "All Time";
    default:
      return "Analytics Report";
  }
};

async function downloadAnalyticsPdf(
  data: AnalyticsData,
  periodLabel: string,
  fileName: string,
) {
  const [{ pdf }, { AnalyticsReportPDF }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./analytics-pdf-report"),
  ]);
  const blob = await pdf(
    <AnalyticsReportPDF data={data} periodLabel={periodLabel} />,
  ).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ExportButton({
  data,
  isLoading,
  period,
  canExport,
}: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);

  if (isLoading) {
    return (
      <button
        type="button"
        disabled
        className="btn-tactile-outline inline-flex h-8.5 items-center gap-1.5 rounded-[9px] px-3 text-[12.5px] font-medium whitespace-nowrap"
      >
        <Loader2 className="size-3.5 animate-spin" strokeWidth={1.85} />
        Export PDF
      </button>
    );
  }

  if (!data || !canExport) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowUpgradeDialog(true)}
          className="btn-tactile-outline button-press-motion inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-[9px] px-3 text-[12.5px] font-medium whitespace-nowrap"
        >
          <Download className="size-3.5" strokeWidth={1.75} />
          Export PDF
        </button>

        <UpgradePlanDialog
          open={showUpgradeDialog}
          onOpenChange={setShowUpgradeDialog}
          title="Unlock analytics export"
          description="PDF analytics export is available on Pro and Elite plans."
          detail="Upgrade your plan to download polished analytics reports for review, coaching, or interview prep tracking."
          ctaLabel="Open billing"
        />
      </>
    );
  }

  const periodLabel = getPeriodLabel(period);
  const fileName = `roundzero-analytics-${period}.pdf`;

  const handleExport = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      await downloadAnalyticsPdf(data, periodLabel, fileName);
    } catch {
      toast.error("Could not export PDF. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      className="btn-tactile-outline button-press-motion inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-[9px] px-3 text-[12.5px] font-medium whitespace-nowrap disabled:cursor-not-allowed"
    >
      {isExporting ? (
        <Loader2 className="size-3.5 animate-spin" strokeWidth={1.85} />
      ) : (
        <Download className="size-3.5" strokeWidth={1.75} />
      )}
      Export PDF
    </button>
  );
}
