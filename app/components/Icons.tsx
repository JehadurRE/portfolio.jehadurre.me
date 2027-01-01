import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

const baseProps = {
  "aria-hidden": true as const,
  fill: "none",
  focusable: "false" as const,
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  strokeWidth: 1.75,
  viewBox: "0 0 24 24",
};

export function ArrowUpRightIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg {...baseProps} height={size} width={size} {...props}>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

export function ArrowDownIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg {...baseProps} height={size} width={size} {...props}>
      <path d="M12 5v14" />
      <path d="m19 12-7 7-7-7" />
    </svg>
  );
}

export function CloseIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg {...baseProps} height={size} width={size} {...props}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export function ChevronLeftIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg {...baseProps} height={size} width={size} {...props}>
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export function ChevronRightIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg {...baseProps} height={size} width={size} {...props}>
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export function EyeIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg {...baseProps} height={size} width={size} {...props}>
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function ZoomInIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg {...baseProps} height={size} width={size} {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.35-4.35" />
      <path d="M11 8v6" />
      <path d="M8 11h6" />
    </svg>
  );
}

export function ZoomOutIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg {...baseProps} height={size} width={size} {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.35-4.35" />
      <path d="M8 11h6" />
    </svg>
  );
}

export function DownloadIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg {...baseProps} height={size} width={size} {...props}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m7 10 5 5 5-5" />
      <path d="M12 15V3" />
    </svg>
  );
}

export function OrbitIcon({ size = 13, ...props }: IconProps) {
  return (
    <svg {...baseProps} height={size} width={size} {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z" />
      <path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z" />
    </svg>
  );
}

export function RotateCcwIcon({ size = 13, ...props }: IconProps) {
  return (
    <svg {...baseProps} height={size} width={size} {...props}>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export function NetworkNodeIcon({ size = 13, ...props }: IconProps) {
  return (
    <svg {...baseProps} height={size} width={size} {...props}>
      <circle cx="12" cy="5" r="2.2" />
      <circle cx="5" cy="18" r="2.2" />
      <circle cx="19" cy="18" r="2.2" />
      <path d="M10.8 7 6.2 16" />
      <path d="M13.2 7 17.8 16" />
      <path d="M7.2 18h9.6" />
    </svg>
  );
}
