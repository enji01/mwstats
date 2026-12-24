"use client";

import { useState, useRef, useEffect } from "react";

interface EntityImageProps {
  src: string;
  alt: string;
  subtitle?: string;
  className?: string;
}

export function EntityImage({ src, alt, subtitle, className = "" }: EntityImageProps) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setFailed(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setFailed(true);
    }
  }, [src]);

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
      ref={imgRef}
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={`h-full w-full object-contain p-2 ${className}`}
    />
  );
}
