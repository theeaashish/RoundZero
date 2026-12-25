import type { CSSProperties } from "react";

const SLAT_COUNT = 32;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

const SLATS = Array.from({ length: SLAT_COUNT }, (_, i) => {
  const t = i / (SLAT_COUNT - 1);
  const dist = Math.abs(t - 0.5) * 2;
  const strength = clamp01((dist - 0.14) / 0.86);
  const heightPct = 34 + strength * 58 + Math.sin(i * 0.72) * 8;
  const isPeak = strength > 0.45 && i % 4 === 1;

  return {
    id: i,
    heightPct,
    strength,
    isPeak,
    visible: strength > 0.02,
  };
});

/**
 * Architectural vertical glass louvers flanking the hero stage.
 * Colors bind directly to RoundZero CSS tokens (--primary, --accent-300,
 * --accent-600, --background) for zero-flash light/dark parity.
 */
export function HeroBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <div className="flex h-full w-full items-stretch justify-between gap-[6px] px-2 sm:gap-[10px] sm:px-5">
        {SLATS.map((slat) => (
          <div
            key={slat.id}
            className="relative flex flex-1 items-center"
            style={{ opacity: slat.visible ? 1 : 0 }}
          >
            <div
              data-peak={slat.isPeak ? "true" : undefined}
              className="rz-kinetic-slat w-full rounded-full"
              style={
                {
                  height: `${slat.heightPct.toFixed(1)}%`,
                  "--slat-strength": slat.strength.toFixed(3),
                } as CSSProperties
              }
            />
          </div>
        ))}
      </div>

      {/* Seamless fades into the page background token */}
      <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-background to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-b from-transparent to-background" />
    </div>
  );
}
