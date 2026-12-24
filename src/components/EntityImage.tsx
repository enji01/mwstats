"use client";

import { useState } from "react";

interface EntityImageProps {
  src: string;
  alt: string;
  subtitle?: string;
  className?: string;
}

export function EntityImage({ src, alt, subtitle, className = "" }: EntityImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-naval-inset px-4 text-center ${className}`}
      >
        <span className="line-clamp-2 text-sm font-semibold text-slate-300">{alt}</span>
        {subtitle ? (
          <span className="mt-1 text-xs text-slate-500">{subtitle}</span>
        ) : null}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`h-full w-full object-contain p-2 ${className}`}
    />
  );
}
