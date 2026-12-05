import { useId } from "react";
import { cn } from "@/lib/utils";

export function Logo({
  variant = "mark",
  className,
}: {
  variant?: "mark" | "full";
  className?: string;
}) {
  const id = useId().replaceAll(":", "");
  const maskId = `logo-arches-${id}`;
  const textPathId = `logo-type-${id}`;
  const radii = [82, 68, 54, 40, 26, 12];

  const mark = (
    <g transform={variant === "full" ? "translate(30 60)" : undefined}>
      <path
        d="M20 135 A100 100 0 0 1 220 135 L20 135 Z"
        fill="currentColor"
        mask={`url(#${maskId})`}
      />
    </g>
  );

  return (
    <svg
      className={cn("logo", `logo-${variant}`, "text-primary", className)}
      viewBox={variant === "full" ? "0 0 300 210" : "0 0 240 150"}
      role="img"
      aria-label="Claim Checker"
    >
      <title>Claim Checker</title>
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="150">
          <rect width="240" height="150" fill="white" />
          {radii.map((radius) => (
            <path
              key={radius}
              d={`M ${120 - radius} 135 A ${radius} ${radius} 0 0 1 ${120 + radius} 135`}
              fill="none"
              stroke="black"
              strokeWidth="4"
            />
          ))}
        </mask>
        {variant === "full" && (
          <path id={textPathId} d="M30 158 A120 120 0 0 1 270 158" fill="none" />
        )}
      </defs>
      {variant === "full" && (
        <text fill="currentColor" fontSize="21" fontWeight="700" letterSpacing="1.7">
          <textPath href={`#${textPathId}`} startOffset="50%" textAnchor="middle">
            CLAIM CHECKER
          </textPath>
        </text>
      )}
      {mark}
    </svg>
  );
}
