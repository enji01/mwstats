"use client";

import { useState, useEffect } from "react";
import { CatalogCard, type CatalogCardItem } from "./CatalogCard";

interface CatalogGridClientProps {
  title: string;
  items: CatalogCardItem[];
  emptyMessage?: string;
}

const PAGE_SIZE = 18;
const COMPARE_STORAGE_KEY = "mwstats_compare_tray_v1";

export function CatalogGridClient({
  title,
  items,
  emptyMessage = "Belum ada unit pada kategori ini.",
}: CatalogGridClientProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Array<{ slug: string }>;
      if (Array.isArray(parsed)) {
        setCompareSlugs(parsed.map((x) => x.slug));
      }
    } catch {
      // Ignore invalid localStorage
    }
  }, []);

  function handleToggleCompare(card: CatalogCardItem) {
    try {
      const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
      const existing: Array<{ slug: string; name: string; kind: string }> = raw
        ? JSON.parse(raw)
        : [];
      const exists = existing.some((x) => x.slug === card.slug);
      let next = existing;
      if (exists) {
        next = existing.filter((x) => x.slug !== card.slug);
      } else {
        const compatible =
          existing.length === 0 || existing[0].kind === card.compareKind;
        const base = compatible ? existing : [];
        if (base.length < 3) {
          next = [
            ...base,
            { slug: card.slug, name: card.name, kind: card.compareKind },
          ];
        }
      }
      window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(next));
      setCompareSlugs(next.map((x) => x.slug));
      window.dispatchEvent(new Event("mwstats-compare-updated"));
    } catch {
      // Ignore storage errors
    }
  }

  const visibleItems = items.slice(0, visibleCount);
  const hasMore = visibleCount < items.length;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-50 sm:text-3xl">{title}</h1>
          <span className="tabular-nums rounded-full border border-naval-border bg-naval-surface px-3 py-1 text-xs font-semibold text-slate-300">
            {items.length}
          </span>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-naval-border bg-naval-surface p-8 text-center text-sm text-slate-300">
          {emptyMessage}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((item) => (
              <CatalogCard
                key={item.slug}
                item={item}
                isInCompare={compareSlugs.includes(item.slug)}
                onToggleCompare={handleToggleCompare}
              />
            ))}
          </div>

          {hasMore ? (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="rounded-lg border border-naval-border-strong bg-naval-surface px-6 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:border-blue-500 hover:bg-naval-hover focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Load more ({items.length - visibleItems.length} remaining)
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
