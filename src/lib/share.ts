import { toast } from "sonner";

export type ShareType = "system-design";

export interface ShareConfig {
  title: string;
  slug: string;
  type: ShareType;
}

export function getSharePath(config: ShareConfig): string {
  const encodedSlug = encodeURIComponent(config.slug);
  switch (config.type) {
    case "system-design":
      return `/dashboard/practice/design/${encodedSlug}`;
  }
}

export function getShareUrl(config: ShareConfig): string {
  if (typeof window === "undefined") return "";
  return `${window.location.origin}${getSharePath(config)}`;
}

// Generates a shareable URL and attempts to share it using the Web Share API.
// Falls back to clipboard copy if the API is unavailable or fails.
export async function share(config: ShareConfig) {
  if (typeof window === "undefined") return;

  const url = getShareUrl(config);
  const label = config.type.replaceAll("-", " ");

  const shareData: ShareData = {
    title: config.title,
    text: `Check out this ${label}: ${config.title}`,
    url,
  };

  try {
    if (
      typeof navigator.share === "function" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare(shareData)
    ) {
      await navigator.share(shareData);
      toast.success("Shared successfully.");
    } else {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied.");
    }
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied.");
    } catch (clipboardError) {
      toast.error("Could not share or copy link.");
      console.error("Share and clipboard fallback failed:", clipboardError);
    }
  }
}
