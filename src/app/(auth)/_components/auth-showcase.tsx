"use client";

import { Database, Globe, Pause, Play, Server } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DitherAvatar } from "@/app/(marketing)/_components/dither-avatar";
import { cn } from "@/lib/utils";
import "./auth-showcase.css";

const BAYER_8 = [
  0, 48, 12, 60, 3, 51, 15, 63, 32, 16, 44, 28, 35, 19, 47, 31, 8, 56, 4, 52,
  11, 59, 7, 55, 40, 24, 36, 20, 43, 27, 39, 23, 2, 50, 14, 62, 1, 49, 13, 61,
  34, 18, 46, 30, 33, 17, 45, 29, 10, 58, 6, 54, 9, 57, 5, 53, 42, 26, 38, 22,
  41, 25, 37, 21,
].map((v) => (v + 0.5) / 64);

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const emptySubscribe = () => () => {};

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

function AuthDitherBackdrop({
  paused,
  reducedMotion,
}: {
  paused: boolean;
  reducedMotion: boolean;
}) {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const isDark = mounted && resolvedTheme === "dark";
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const host = canvas.parentElement;
    if (!host) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cell = 3;
    let gw = 0;
    let gh = 0;
    let img: ImageData | null = null;

    const palette: [number, number, number][] = isDark
      ? [
          [16, 17, 22],
          [20, 26, 42],
          [24, 44, 96],
          [32, 70, 168],
          [52, 110, 236],
        ]
      : [
          [14, 46, 168],
          [22, 70, 222],
          [40, 102, 250],
          [82, 144, 255],
          [156, 200, 255],
        ];

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      gw = Math.max(1, Math.ceil(w / cell));
      gh = Math.max(1, Math.ceil(h / cell));
      canvas.width = gw;
      canvas.height = gh;
      img = ctx.createImageData(gw, gh);
    };

    const render = (t: number) => {
      if (!img || !gw || !gh) return;
      const data = img.data;
      const last = palette.length - 1;
      const invW = 1 / gw;
      const invH = 1 / gh;

      for (let y = 0; y < gh; y++) {
        const ny = y * invH;
        const by = (y & 7) << 3;
        for (let x = 0; x < gw; x++) {
          const nx = x * invW;
          const cx = nx - 0.5;

          const ridge =
            0.35 -
            0.18 * (cx * cx * 2.4) +
            0.055 * Math.sin(nx * 5 + t * 0.42) +
            0.03 * Math.cos(nx * 8.4 - t * 0.28 + ny * 2);

          const fold =
            0.5 +
            0.5 *
              Math.sin(
                nx * 6 - ny * 4.2 + t * 0.32 + Math.cos(nx * 3 + t * 0.18),
              );

          let v: number;
          if (isDark) {
            const dx = cx * 1.55;
            const dy = (ny - 0.36) * 2.2;
            const aura = Math.exp(-(dx * dx + dy * dy));
            const crest = Math.exp(-((ny - ridge) * (ny - ridge)) / 0.034);
            const bottomFade = clamp01((0.92 - ny) / 0.32);
            v = clamp01(
              (aura * (0.62 + 0.28 * fold) + crest * 0.28) * bottomFade,
            );
          } else {
            const dx = cx * 1.45;
            const dy = (ny - 0.24) * 1.9;
            const topLight = Math.exp(-(dx * dx + dy * dy));
            const waveBand =
              Math.exp(-((ny - ridge - 0.06) * (ny - ridge - 0.06)) / 0.055) *
              (0.6 + 0.4 * fold);
            const bottomCalm = 1 - 0.56 * clamp01((ny - 0.54) / 0.34);
            v = clamp01(
              (topLight * 0.58 + waveBand * 0.46 + (1 - ny) * 0.3) * bottomCalm,
            );
          }

          const scaled = v * last;
          const idx = Math.floor(scaled);
          const frac = scaled - idx;
          const threshold = BAYER_8[by + (x & 7)] ?? 0.5;
          const stop = Math.min(last, idx + (frac > threshold ? 1 : 0));
          const c = palette[stop] ?? palette[0];

          const p = (y * gw + x) << 2;
          data[p] = c[0];
          data[p + 1] = c[1];
          data[p + 2] = c[2];
          data[p + 3] = 255;
        }
      }

      ctx.putImageData(img, 0, 0);
    };

    resize();
    render(0);

    let raf = 0;
    let disposed = false;
    let onScreen = true;
    let lastDraw = 0;
    const minFrameMs = 1000 / 12;
    const startMs = performance.now();

    const tick = (now: number) => {
      if (disposed || reducedMotion || paused || !onScreen || document.hidden) {
        raf = 0;
        return;
      }
      if (now - lastDraw >= minFrameMs) {
        lastDraw = now;
        render((now - startMs) / 1000);
      }
      raf = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (disposed || reducedMotion || paused) return;
      if (!raf && onScreen && !document.hidden) {
        raf = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (raf) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    startLoop();

    const ro = new ResizeObserver(() => {
      if (disposed) return;
      resize();
      render(
        reducedMotion || paused ? 0 : (performance.now() - startMs) / 1000,
      );
    });
    ro.observe(host);

    const io = new IntersectionObserver(([entry]) => {
      if (disposed) return;
      onScreen = entry ? entry.isIntersecting : true;
      if (onScreen) startLoop();
      else stopLoop();
    });
    io.observe(host);

    const onVisibility = () => {
      if (disposed) return;
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      disposed = true;
      if (raf) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      }
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [isDark, paused, reducedMotion]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <canvas ref={canvasRef} className="rz-auth-reel__dither" />
    </div>
  );
}

type Beat = 0 | 1 | 2;

const CHAPTERS: ReadonlyArray<{ id: Beat; label: string }> = [
  { id: 0, label: "Voice loop" },
  { id: 1, label: "Design arena" },
  { id: 2, label: "Scorecard" },
];

const EQ_HEIGHTS = [10, 18, 13, 22, 16, 11, 19, 12] as const;

const SCORE_ROWS = [
  { label: "Problem solving", value: 88 },
  { label: "System design", value: 84 },
  { label: "Communication", value: 81 },
] as const;

const SPECS = [
  { value: "~850 ms", label: "Voice turn onset" },
  { value: "0–100", label: "Rubric scorecard" },
  { value: "3 modes", label: "Voice, code, design" },
] as const;

export function AuthShowcase() {
  const reducedMotion = usePrefersReducedMotion();
  const [beat, setBeat] = useState<Beat>(0);
  const [paused, setPaused] = useState(false);
  const [cycleKey, setCycleKey] = useState(0);

  const activeBeat: Beat = reducedMotion ? 2 : beat;

  // biome-ignore lint/correctness/useExhaustiveDependencies: reset 4s interval whenever beat changes or user selects a chapter
  useEffect(() => {
    if (reducedMotion || paused) return;
    const timer = window.setTimeout(() => {
      setBeat((prev) => ((prev + 1) % 3) as Beat);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [beat, cycleKey, paused, reducedMotion]);

  const handleSelect = (next: Beat) => {
    setBeat(next);
    setCycleKey((k) => k + 1);
  };

  return (
    <section
      aria-label="RoundZero product preview"
      className="rz-auth-reel px-7 py-6 xl:px-10 xl:py-8"
    >
      <AuthDitherBackdrop paused={paused} reducedMotion={reducedMotion} />
      <div className="rz-auth-reel__vignette" aria-hidden="true" />

      {!reducedMotion ? (
        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          aria-label={paused ? "Play preview" : "Pause preview"}
          className="absolute top-3.5 end-3.5 z-20 flex size-7 cursor-pointer items-center justify-center rounded-[8px] bg-black/25 text-white transition-colors hover:bg-black/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80 dark:bg-white/10 dark:text-white/85 dark:hover:bg-white/20 dark:hover:text-white"
        >
          {paused ? (
            <Play className="size-3.5 translate-x-[0.5px] fill-current" />
          ) : (
            <Pause className="size-3.5 fill-current" />
          )}
        </button>
      ) : null}

      {/* Center product preview stage */}
      <div className="relative z-10 my-auto flex w-full max-w-[460px] flex-col items-center gap-6">
        <div className="w-full overflow-hidden rounded-[16px] border border-white/15 bg-[#0f1014]/90 p-5 text-white shadow-2xl">
          {activeBeat === 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <DitherAvatar seed="interviewer-auth" size={30} />
                  <div>
                    <p className="text-[13px] font-medium leading-tight text-white">
                      Interviewer
                    </p>
                    <p className="text-[11.5px] leading-tight text-white/55">
                      Senior backend loop
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/85">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  Live
                </span>
              </div>

              <p className="text-[15px] leading-snug font-medium tracking-[-0.015em] text-white/95">
                &ldquo;How would you handle cache invalidation when writes spike
                under a regional failover?&rdquo;
              </p>

              <div className="flex items-center justify-between gap-4 rounded-[10px] bg-white/[0.06] px-3.5 py-2.5">
                <div className="flex items-center gap-1" aria-hidden="true">
                  {EQ_HEIGHTS.map((height, index) => (
                    <span
                      key={height}
                      className="rz-eq-bar w-1 rounded-full bg-[#60a5fa]"
                      style={{
                        height,
                        animationDelay: `${index * 95}ms`,
                        animationPlayState: paused ? "paused" : "running",
                      }}
                    />
                  ))}
                </div>
                <span className="text-[11.5px] text-white/60 tabular-nums">
                  136 WPM · 0 fillers
                </span>
              </div>
            </div>
          ) : activeBeat === 1 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[13px] font-medium text-white">
                  Distributed rate limiter
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 tabular-nums">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  p95 2.1 ms
                </span>
              </div>

              <div className="relative flex items-center justify-between rounded-[12px] bg-white/[0.04] px-4 py-5">
                <div className="flex flex-col items-center gap-1.5">
                  <span className="flex size-9 items-center justify-center rounded-[9px] bg-white/10 text-white">
                    <Globe className="size-4" />
                  </span>
                  <span className="text-[11px] text-white/70">Gateway</span>
                </div>

                <div className="relative h-px flex-1 mx-2 bg-white/20">
                  <span
                    className="rz-packet-dot absolute -top-[2.5px] start-0 size-1.5 rounded-full bg-[#60a5fa]"
                    style={{
                      animationPlayState: paused ? "paused" : "running",
                    }}
                  />
                </div>

                <div className="flex flex-col items-center gap-1.5">
                  <span className="flex size-9 items-center justify-center rounded-[9px] bg-[#2b7fff]/25 text-[#93c5fd] ring-1 ring-[#60a5fa]/40">
                    <Server className="size-4" />
                  </span>
                  <span className="text-[11px] text-white">Redis</span>
                </div>

                <div className="relative h-px flex-1 mx-2 bg-white/20">
                  <span
                    className="rz-packet-dot absolute -top-[2.5px] start-0 size-1.5 rounded-full bg-emerald-400"
                    style={{
                      animationDelay: "0.9s",
                      animationPlayState: paused ? "paused" : "running",
                    }}
                  />
                </div>

                <div className="flex flex-col items-center gap-1.5">
                  <span className="flex size-9 items-center justify-center rounded-[9px] bg-white/10 text-white">
                    <Database className="size-4" />
                  </span>
                  <span className="text-[11px] text-white/70">Primary</span>
                </div>
              </div>

              <p className="text-[12px] text-white/60 tabular-nums">
                100K RPS mixed workload · 94% cache hit rate
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[12px] text-white/55">Session scorecard</p>
                  <div className="mt-0.5 flex items-baseline gap-1.5 tabular-nums">
                    <span className="text-[30px] leading-none font-semibold tracking-[-0.03em] text-white">
                      84
                    </span>
                    <span className="text-[13px] text-white/55">/ 100</span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  Strong
                </span>
              </div>

              <div className="space-y-2.5 border-t border-white/10 pt-3.5">
                {SCORE_ROWS.map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-white/70">{row.label}</span>
                      <span className="font-medium text-white tabular-nums">
                        {row.value}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#3b82f6]"
                        style={{ width: `${row.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Interactive chapter tabs */}
        <div
          role="tablist"
          aria-label="Preview stages"
          className="grid w-full grid-cols-3 gap-3"
        >
          {CHAPTERS.map((chapter) => {
            const isActive = activeBeat === chapter.id;
            const isDone = activeBeat > chapter.id;
            return (
              <button
                key={chapter.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelect(chapter.id)}
                className="flex cursor-pointer flex-col gap-2 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80"
              >
                <span
                  className={cn(
                    "text-[12px] font-medium transition-colors",
                    isActive
                      ? "text-white"
                      : "text-white/60 hover:text-white/85",
                  )}
                >
                  {chapter.label}
                </span>
                <span className="h-0.5 w-full overflow-hidden rounded-full bg-white/25">
                  {isActive && !reducedMotion ? (
                    <span
                      key={`${chapter.id}-${cycleKey}`}
                      data-paused={paused}
                      className="rz-chapter-fill block h-full w-full rounded-full bg-white"
                    />
                  ) : (
                    <span
                      className={cn(
                        "block h-full rounded-full bg-white",
                        isDone || (reducedMotion && isActive)
                          ? "w-full"
                          : "w-0",
                      )}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Editorial anchor */}
      <div className="relative z-10 mx-auto flex w-full max-w-[480px] flex-col items-center text-center">
        <h2 className="text-balance text-[clamp(1.25rem,1.05rem+0.5vw,1.55rem)] leading-[1.2] font-medium tracking-[-0.025em] text-white">
          Practice real loops, get scored honestly.
        </h2>
        <p className="mt-1.5 max-w-[44ch] text-pretty text-[13.5px] leading-[1.5] text-white/75">
          Full-duplex voice interviews, an interactive design arena, and
          timestamped feedback in one workspace.
        </p>

        <div className="mt-5 grid w-full grid-cols-3 gap-4 border-t border-white/15 pt-4">
          {SPECS.map((spec) => (
            <div
              key={spec.label}
              className="flex flex-col items-center gap-0.5"
            >
              <span className="text-[16px] font-semibold tracking-[-0.02em] text-white tabular-nums">
                {spec.value}
              </span>
              <span className="text-[11.5px] leading-tight text-white/70">
                {spec.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
