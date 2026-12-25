"use client";

import { Mic, MicOff } from "lucide-react";
import { memo } from "react";
import { DitherAvatar } from "@/app/(marketing)/_components/dither-avatar";
import { cn } from "@/lib/utils";

export const SelfPresence = memo(function SelfPresence({
  isMicOn,
}: {
  isMicOn: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-full px-2 py-1 text-[12.5px] transition-colors duration-200",
        isMicOn
          ? "bg-primary/10 text-foreground"
          : "bg-muted/70 text-muted-foreground",
      )}
    >
      <DitherAvatar seed="candidate-self" size={20} />
      <span className="font-medium">You</span>
      {isMicOn ? (
        <Mic className="size-3.5 text-primary" aria-hidden="true" />
      ) : (
        <MicOff
          className="size-3.5 text-muted-foreground/70"
          aria-hidden="true"
        />
      )}
      <span className="sr-only">
        {isMicOn ? "microphone open" : "microphone muted"}
      </span>
    </div>
  );
});
