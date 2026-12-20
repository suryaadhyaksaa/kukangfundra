"use client";

import Image from "next/image";
import { useState } from "react";
import { LOGO_PATH } from "@/lib/config/site";
import { cn } from "@/lib/utils";

interface BrandWatermarkProps {
  /** Rentang wajib: 0.05 sampai 0.12 (default 0.07) */
  opacity?: number;
  className?: string;
  imageClassName?: string;
  position?: "center" | "right" | "bottom-right";
}

export function BrandWatermark({
  opacity = 0.07,
  className,
  imageClassName,
  position = "center",
}: BrandWatermarkProps) {
  const [hasError, setHasError] = useState(false);
  const clampedOpacity = Math.min(0.12, Math.max(0.05, opacity));

  if (hasError) return null;

  const positionClasses = {
    center: "inset-0 items-center justify-center",
    right: "inset-y-0 -right-16 items-center justify-end sm:-right-8",
    "bottom-right": "-bottom-12 -right-12 items-end justify-end",
  }[position];

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute z-0 flex overflow-hidden select-none",
        positionClasses,
        className,
      )}
    >
      <Image
        src={LOGO_PATH}
        alt=""
        width={680}
        height={680}
        onError={() => setHasError(true)}
        style={{ opacity: clampedOpacity }}
        className={cn(
          "h-[340px] w-[340px] object-contain mix-blend-lighten sm:h-[520px] sm:w-[520px] lg:h-[640px] lg:w-[640px]",
          imageClassName,
        )}
      />
    </div>
  );
}
