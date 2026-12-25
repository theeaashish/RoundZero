"use client";

import { Pause, Play, Volume2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

let activeAudioCleanup: (() => void) | null = null;

interface AudioPlayButtonProps {
  audioUrl: string | null;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "ghost" | "outline";
  className?: string;
}

export function AudioPlayButton({
  audioUrl,
  size = "md",
  className,
}: AudioPlayButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedSrcRef = useRef<string | null>(null);
  const stopSelfRef = useRef<() => void>(() => {});

  const sizeClasses = {
    sm: "size-7",
    md: "size-9",
    lg: "size-11",
  };

  const iconSizes = {
    sm: "size-3.5",
    md: "size-4",
    lg: "size-5",
  };

  const detachHandlers = useCallback((audio: HTMLAudioElement) => {
    audio.oncanplaythrough = null;
    audio.onplay = null;
    audio.ontimeupdate = null;
    audio.onended = null;
    audio.onerror = null;
    audio.onpause = null;
  }, []);

  const resetUi = useCallback(() => {
    setProgress(0);
    setIsPlaying(false);
    setIsLoading(false);
  }, []);

  const stopSelf = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    if (activeAudioCleanup === stopSelfRef.current) {
      activeAudioCleanup = null;
    }
    resetUi();
  }, [resetUi]);

  useEffect(() => {
    stopSelfRef.current = stopSelf;
  }, [stopSelf]);

  const togglePlay = useCallback(() => {
    if (!audioUrl) return;

    if (!audioRef.current) {
      audioRef.current = new Audio();
    }

    const audio = audioRef.current;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      setIsLoading(false);
      if (activeAudioCleanup === stopSelfRef.current) {
        activeAudioCleanup = null;
      }
      return;
    }

    if (activeAudioCleanup && activeAudioCleanup !== stopSelfRef.current) {
      activeAudioCleanup();
    }
    activeAudioCleanup = stopSelfRef.current;

    const handleEnded = () => {
      if (activeAudioCleanup === stopSelfRef.current) {
        activeAudioCleanup = null;
      }
      resetUi();
    };

    audio.onplay = () => {
      setIsLoading(false);
      setIsPlaying(true);
    };
    audio.ontimeupdate = () => {
      if (audio.duration && Number.isFinite(audio.duration)) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };
    audio.onpause = () => {
      setIsPlaying(false);
      setIsLoading(false);
      if (activeAudioCleanup === stopSelfRef.current) {
        activeAudioCleanup = null;
      }
    };
    audio.onended = handleEnded;
    audio.onerror = handleEnded;

    if (loadedSrcRef.current !== audioUrl) {
      setIsLoading(true);
      loadedSrcRef.current = audioUrl;
      audio.src = audioUrl;
      audio.oncanplaythrough = () => {
        audio.oncanplaythrough = null;
        setIsLoading(false);
        void audio.play().catch(handleEnded);
      };
      audio.load();
    } else {
      void audio.play().catch(handleEnded);
    }
  }, [audioUrl, isPlaying, resetUi]);

  useEffect(() => {
    return () => {
      const audio = audioRef.current;
      if (audio) {
        detachHandlers(audio);
        audio.pause();
        audio.src = "";
        audioRef.current = null;
      }
      loadedSrcRef.current = null;
      if (activeAudioCleanup === stopSelfRef.current) {
        activeAudioCleanup = null;
      }
    };
  }, [detachHandlers]);

  if (!audioUrl) {
    return (
      <button
        type="button"
        disabled
        aria-label="No audio available"
        className={cn(
          sizeClasses[size],
          "inline-flex shrink-0 items-center justify-center rounded-full text-muted-foreground/40",
          className,
        )}
      >
        <Volume2 className={iconSizes[size]} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={togglePlay}
      aria-label={isPlaying ? "Pause audio" : "Play audio"}
      className={cn(
        sizeClasses[size],
        "button-press-motion relative inline-flex shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        isPlaying
          ? "bg-primary/10 text-primary"
          : "bg-background text-foreground shadow-[var(--surface-ring)] hover:bg-muted",
        className,
      )}
    >
      {isPlaying ? (
        <svg
          className="absolute inset-0 size-full -rotate-90"
          viewBox="0 0 36 36"
          aria-hidden="true"
        >
          <circle
            cx="18"
            cy="18"
            r="16"
            fill="none"
            className="stroke-primary/20"
            strokeWidth="2"
          />
          <circle
            cx="18"
            cy="18"
            r="16"
            fill="none"
            className="stroke-primary transition-[stroke-dasharray] duration-100"
            strokeWidth="2"
            strokeDasharray={`${progress} 100`}
            strokeLinecap="round"
          />
        </svg>
      ) : null}

      <span className="relative z-10">
        {isLoading ? (
          <span
            className={cn(
              iconSizes[size],
              "block animate-pulse rounded-full bg-primary/50",
            )}
          />
        ) : isPlaying ? (
          <Pause className={cn(iconSizes[size], "fill-current")} />
        ) : (
          <Play
            className={cn(iconSizes[size], "translate-x-[0.5px] fill-current")}
          />
        )}
      </span>
    </button>
  );
}
