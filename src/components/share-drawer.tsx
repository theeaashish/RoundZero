"use client";

import { Check, Copy, Link2, Mail, Share } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getShareUrl, type ShareConfig, share } from "@/lib/share";
import { cn } from "@/lib/utils";

interface ShareDrawerProps {
  children: React.ReactNode;
  config: ShareConfig;
}

function XGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93zM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37z" />
    </svg>
  );
}

export function ShareDrawer({ children, config }: ShareDrawerProps) {
  const inputId = useId();
  const [open, setOpen] = useState(false);
  const [hasCopied, setHasCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const copyTimeoutRef = useRef<number | null>(null);

  const url = open && typeof window !== "undefined" ? getShareUrl(config) : "";

  useEffect(() => {
    if (!open) return;
    setCanNativeShare(typeof navigator.share === "function");
  }, [open]);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const onCopy = async () => {
    const targetUrl = url || getShareUrl(config);
    if (!targetUrl) return;
    try {
      await navigator.clipboard.writeText(targetUrl);
      setHasCopied(true);
      toast.success("Link copied.");
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = window.setTimeout(() => {
        setHasCopied(false);
        copyTimeoutRef.current = null;
      }, 2000);
    } catch {
      toast.error("Could not copy link.");
    }
  };

  const label = config.type.replaceAll("-", " ");
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(
    `Practice "${config.title}" on RoundZero`,
  );
  const encodedSubject = encodeURIComponent(config.title);
  const encodedBody = encodeURIComponent(`${config.title}\n\n${url}`);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="gap-0 overflow-hidden rounded-[18px] border border-border/80 bg-card p-0 shadow-[var(--surface-ring)] sm:max-w-[440px]">
        <DialogHeader className="space-y-1 px-5 pt-5 pb-4 text-start pe-12">
          <DialogTitle className="text-[16px] font-semibold tracking-[-0.015em] text-foreground">
            Share {label}
          </DialogTitle>
          <DialogDescription
            title={config.title}
            className="truncate text-[13px] text-muted-foreground"
          >
            {config.title}
          </DialogDescription>
        </DialogHeader>

        {/* Copy link well (concentric 12px outer / 8px inner / 4px gap) */}
        <div className="px-5 pb-5">
          <div className="flex items-center gap-1.5 rounded-[12px] border border-border/80 bg-muted/50 p-1">
            <div className="flex min-w-0 flex-1 items-center gap-2 ps-2">
              <Link2
                className="size-3.5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <label htmlFor={inputId} className="sr-only">
                Share link
              </label>
              <input
                id={inputId}
                type="text"
                readOnly
                value={url}
                onFocus={(event) => event.currentTarget.select()}
                className="min-w-0 flex-1 truncate bg-transparent text-[13px] text-foreground outline-none focus-visible:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={onCopy}
              className={cn(
                "button-press-motion inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] px-3 text-[12.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                hasCopied ? "bg-emerald-600 text-white" : "btn-tactile-primary",
              )}
            >
              {hasCopied ? (
                <>
                  <Check className="size-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="size-3.5" />
                  Copy link
                </>
              )}
            </button>
          </div>
        </div>

        {/* Quiet footer share destinations */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 bg-muted/30 px-5 py-3">
          <span className="text-[12px] text-muted-foreground">Share via</span>

          <div className="flex items-center gap-1">
            <a
              href={`mailto:?subject=${encodedSubject}&body=${encodedBody}`}
              className="inline-flex h-7.5 items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium text-foreground transition-colors hover:bg-black/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:bg-white/[0.07]"
            >
              <Mail className="size-3.5 text-muted-foreground" />
              Email
            </a>

            <a
              href={`https://x.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Share on X"
              className="inline-flex size-7.5 items-center justify-center rounded-[7px] text-foreground transition-colors hover:bg-black/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:bg-white/[0.07]"
            >
              <XGlyph className="size-3.5" />
            </a>

            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Share on LinkedIn"
              className="inline-flex size-7.5 items-center justify-center rounded-[7px] text-foreground transition-colors hover:bg-black/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:bg-white/[0.07]"
            >
              <LinkedInGlyph className="size-3.5" />
            </a>

            {canNativeShare ? (
              <button
                type="button"
                onClick={() => void share(config)}
                className="inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium text-foreground transition-colors hover:bg-black/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:bg-white/[0.07]"
              >
                <Share className="size-3.5 text-muted-foreground" />
                More
              </button>
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
