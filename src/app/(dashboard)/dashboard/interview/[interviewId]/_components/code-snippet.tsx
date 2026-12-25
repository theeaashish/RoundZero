"use client";

import { Check, Code2, Copy } from "lucide-react";
import { memo, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface CodeSnippetProps {
  code: string;
  language: string;
  title?: string;
  className?: string;
}

export const CodeSnippet = memo(function CodeSnippet({
  code,
  language,
  title,
  className,
}: CodeSnippetProps) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy snippet.");
    }
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[12px] border border-border/80 bg-muted/30 text-foreground",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-border/70 bg-muted/50 px-3 py-1.5">
        <div className="flex items-center gap-2">
          <Code2 className="size-3.5 text-muted-foreground" />
          <span className="text-[12.5px] font-medium text-foreground">
            {title || "Shared code"}
          </span>
          <span className="rounded bg-background/80 px-1.5 py-0.5 text-[11px] text-muted-foreground">
            {language}
          </span>
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              className="inline-flex size-6.5 cursor-pointer items-center justify-center rounded-[6px] text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              onClick={handleCopy}
              aria-label="Copy snippet"
            >
              {copied ? (
                <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="size-3.5" />
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent className="text-xs">
            {copied ? "Copied" : "Copy code"}
          </TooltipContent>
        </Tooltip>
      </div>

      <div className="cmdk-scroll overflow-x-auto p-3.5">
        <pre className="font-mono text-[12px] leading-relaxed text-foreground/90">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
});
