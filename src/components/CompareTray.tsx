"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  COMPARE_LIMIT_EVENT,
  COMPARE_UPDATED_EVENT,
  MAX_COMPARE_ITEMS,
  buildComparePageHref,
  clearCompareTray,
  readCompareTray,
  removeCompareTrayItem,
  type CompareKind,
  type CompareTrayItem,
} from "@/lib/compare-tray";

const KIND_LABELS: Record<CompareKind, string> = {
  ship: "Ships / Preset",
  module: "Modules",
  aircraft: "Aircraft",
  uuv: "Unmanned Vessels",
};

export function CompareTray() {
  const pathname = usePathname();
  const [items, setItems] = useState<CompareTrayItem[]>([]);
  const [limitWarning, setLimitWarning] = useState(false);

  useEffect(() => {
    const sync = () => setItems(readCompareTray());
    const onLimit = () => {
      setLimitWarning(true);
      window.setTimeout(() => setLimitWarning(false), 3000);
    };

    sync();
    window.addEventListener(COMPARE_UPDATED_EVENT, sync);
    window.addEventListener(COMPARE_LIMIT_EVENT, onLimit);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(COMPARE_UPDATED_EVENT, sync);
      window.removeEventListener(COMPARE_LIMIT_EVENT, onLimit);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (items.length === 0 || pathname === "/compare") {
    return null;
  }

  const activeKind = items[0].kind;
  const compareHref = buildComparePageHref(items);

  return (
    <aside
      aria-label="Compare tray"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-naval-border-strong bg-naval-surface/95 px-4 py-3 shadow-2xl backdrop-blur lg:left-[260px]"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="tabular-nums rounded-md bg-accent-primary/20 px-2.5 py-1 text-xs font-bold text-accent-primary">
            {KIND_LABELS[activeKind]} · {items.length}/{MAX_COMPARE_ITEMS}
          </span>

          {items.map((item) => (
            <span
              key={item.slug}
              className="inline-flex items-center gap-1.5 rounded border border-naval-border-strong bg-naval-inset px-2.5 py-1 text-xs font-medium text-zinc-100"
            >
              <span className="max-w-[160px] truncate">{item.name}</span>
              <button
                type="button"
                aria-label={`Hapus ${item.name}`}
                onClick={() => removeCompareTrayItem(item.slug)}
                className="rounded px-1 text-zinc-400 hover:bg-naval-hover hover:text-red-300"
              >
                &times;
              </button>
            </span>
          ))}

          {limitWarning ? (
            <span
              role="status"
              className="rounded-md border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-200"
            >
              Maksimal 3 item untuk dibandingkan.
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            type="button"
            onClick={() => clearCompareTray()}
            className="rounded border border-naval-border-strong bg-naval-inset px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-red-500 hover:text-red-300"
          >
            Clear
          </button>
          <Link
            href={compareHref}
            className="tabular-nums rounded bg-accent-primary px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            Compare ({items.length}/{MAX_COMPARE_ITEMS})
          </Link>
        </div>
      </div>
    </aside>
  );
}
