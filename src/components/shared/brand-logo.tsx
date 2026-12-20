"use client";

import Image from "next/image";
import { useState } from "react";
import { LOGO_PATH } from "@/lib/config/site";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  width?: number;
  height?: number;
  className?: string;
  blendBlack?: boolean;
  priority?: boolean;
}

export function BrandLogo({
  width = 40,
  height = 40,
  className,
  blendBlack = true,
  priority = false,
}: BrandLogoProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        aria-label="Logo Kukang EV ITERA"
        style={{ width, height }}
        className={cn(
          "flex shrink-0 items-center justify-center rounded-md border border-metallic-gold/40 bg-bg-secondary font-heading text-xs font-bold tracking-wider text-metallic-gold",
          className,
        )}
      >
        KEV
      </div>
    );
  }

  return (
    <Image
      src={LOGO_PATH}
      alt="Logo Resmi Kukang EV ITERA"
      width={width}
      height={height}
      priority={priority}
      onError={() => setHasError(true)}
      className={cn(
        "shrink-0 object-contain select-none",
        blendBlack && "mix-blend-lighten",
        className,
      )}
    />
  );
}
