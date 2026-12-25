import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Primary RoundZero brand mark (4-petal squircle), themed to the cobalt
 * brand palette (`#2b7fff` → `#155dfc` → `#1447e6`) with subtle top rim sheen
 * and inner depth so it reads crisply on both light and dark surfaces.
 */
export function RoundZeroLogoIcon({ className }: { className?: string }) {
  const rawId = useId();
  const id = rawId.replace(/:/g, "");
  const bgId = `rz-bg-${id}`;
  const strokeId = `rz-stroke-${id}`;
  const innerId = `rz-inner-${id}`;
  const clipId = `rz-clip-${id}`;

  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("size-6 shrink-0", className)}
    >
      <g clipPath={`url(#${clipId})`}>
        <g filter={`url(#${innerId})`}>
          <rect width="44" height="44" rx="9.5" fill={`url(#${bgId})`} />
          <rect
            x="0.916667"
            y="0.916667"
            width="42.1667"
            height="42.1667"
            rx="8.58333"
            stroke={`url(#${strokeId})`}
            strokeWidth="1.83333"
          />
          <g transform="translate(-1 -0.358398)">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M21.6057 20.8208L21.6055 20.8214C21.5857 20.9071 21.57 20.9747 21.5614 21.0131C21.5225 21.0207 21.4539 21.0346 21.367 21.0522C21.0496 21.1166 20.488 21.2304 20.2366 21.2665C19.5972 21.3583 18.7113 21.4488 17.7279 21.4425C15.789 21.43 13.3425 21.0401 11.7261 19.3895C9.41062 17.0252 9.42678 13.2722 11.7622 11.007C14.0976 8.74186 17.8679 8.82225 20.1833 11.1866C21.7997 12.8371 22.1285 15.2811 22.0913 17.2103C22.0724 18.1889 21.9586 19.0679 21.85 19.7017C21.8073 19.9508 21.6785 20.5067 21.6057 20.8208ZM34.3811 20.8207C34.3611 20.9067 34.3454 20.9746 34.3368 21.0131C34.2979 21.0207 34.2294 21.0346 34.1426 21.0522L34.1424 21.0522C33.825 21.1166 33.2634 21.2304 33.012 21.2665C32.3726 21.3583 31.4867 21.4488 30.5033 21.4425C28.5644 21.43 26.1179 21.0401 24.5014 19.3895C22.186 17.0252 22.2022 13.2722 24.5376 11.007C26.873 8.74186 30.6433 8.82225 32.9587 11.1866C34.5751 12.8371 34.9039 15.2811 34.8667 17.2103C34.8477 18.1889 34.734 19.0679 34.6254 19.7017C34.5827 19.9508 34.4539 20.5066 34.3811 20.8207L34.3811 20.8207ZM24.4086 23.8825L24.4086 23.8828L24.4086 23.8828C24.335 24.1967 24.2048 24.7522 24.1615 25.0013C24.0512 25.6348 23.9354 26.5135 23.914 27.492C23.872 29.4211 24.1947 31.8659 25.807 33.5204C28.1166 35.8904 31.8867 35.9801 34.2277 33.7206C36.5687 31.4612 36.5942 27.7083 34.2846 25.3383C32.6723 23.6838 30.2267 23.2879 28.2879 23.2706C27.3045 23.2618 26.4184 23.3502 25.7787 23.4404C25.5272 23.4758 24.9653 23.5883 24.6478 23.6519L24.6477 23.6519C24.5608 23.6693 24.4922 23.683 24.4533 23.6905C24.4446 23.7289 24.4288 23.7967 24.4086 23.8825ZM11.6361 23.8022C11.6563 23.7163 11.6722 23.6484 11.6809 23.61C11.7198 23.6025 11.7884 23.5887 11.8753 23.5713C12.1928 23.5078 12.7548 23.3953 13.0063 23.3598C13.6459 23.2696 14.532 23.1812 15.5154 23.19C17.4543 23.2073 19.8998 23.6032 21.5121 25.2577C23.8217 27.6277 23.7962 31.3806 21.4552 33.6401C19.1142 35.8995 15.3441 35.8099 13.0345 33.4399C11.4222 31.7854 11.0996 29.3406 11.1416 27.4114C11.1629 26.4329 11.2788 25.5542 11.389 24.9207C11.4323 24.6716 11.5625 24.1161 11.6361 23.8022Z"
              fill="#FFFFFF"
            />
          </g>
        </g>
      </g>
      <rect
        x="0.1"
        y="0.1"
        width="43.8"
        height="43.8"
        rx="9.4"
        stroke="#1447E6"
        strokeOpacity="0.28"
        strokeWidth="0.2"
      />
      <defs>
        <filter
          id={innerId}
          x="0"
          y="-17.875"
          width="44"
          height="61.875"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="BackgroundImageFix"
            result="shape"
          />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="-17.875" />
          <feGaussianBlur stdDeviation="30" />
          <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.08 0 0 0 0 0.28 0 0 0 0 0.9 0 0 0 0.24 0"
          />
          <feBlend mode="normal" in2="shape" result="effect1_innerShadow" />
        </filter>
        <linearGradient
          id={bgId}
          x1="22"
          y1="0"
          x2="22"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#2B7FFF" />
          <stop offset="0.55" stopColor="#155DFC" />
          <stop offset="1" stopColor="#1447E6" />
        </linearGradient>
        <linearGradient
          id={strokeId}
          x1="22"
          y1="0"
          x2="22"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#60A5FA" stopOpacity="0.65" />
          <stop offset="1" stopColor="#193CB8" stopOpacity="0.5" />
        </linearGradient>
        <clipPath id={clipId}>
          <rect width="44" height="44" rx="9.5" fill="#FFFFFF" />
        </clipPath>
      </defs>
    </svg>
  );
}

export function RoundZeroLogo({
  iconClassName,
  textClassName,
  className,
}: {
  iconClassName?: string;
  textClassName?: string;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <RoundZeroLogoIcon className={iconClassName} />
      <span
        className={cn(
          "text-[14.5px] font-semibold tracking-[-0.02em] text-neutral-900 dark:text-neutral-100",
          textClassName,
        )}
      >
        RoundZero
      </span>
    </span>
  );
}
