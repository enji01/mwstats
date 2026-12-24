"use client";

import { useState, useEffect, useMemo } from "react";
import { CatalogCard, type CatalogCardItem } from "./CatalogCard";
import { FilterDrawer } from "./FilterDrawer";
import {
  EMPTY_FILTER_STATE,
  countActiveFilters,
  extractFilterOptions,
  filterCatalogItems,
  type CatalogFilterState,
} from "@/lib/filter-catalog";

import {
  COMPARE_UPDATED_EVENT,
  readCompareTray,
  toggleCompareTrayItem,
} from "@/lib/compare-tray";

interface CatalogGridClientProps {
  title: string;
  items: CatalogCardItem[];
  emptyMessage?: string;
  subtitleTag?: string;
}

const PAGE_SIZE = 18;

export function CatalogGridClient({
  title,
  items,
  emptyMessage = "Tidak ada unit yang sesuai filter.",
  subtitleTag,
}: CatalogGridClientProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filterState, setFilterState] = useState<CatalogFilterState>(EMPTY_FILTER_STATE);

  useEffect(() => {
    const sync = () => setCompareSlugs(readCompareTray().map((x) => x.slug));
    sync();
    window.addEventListener(COMPARE_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(COMPARE_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const filterOptions = useMemo(() => extractFilterOptions(items), [items]);
  const filteredItems = useMemo(
    () => filterCatalogItems(items, filterState),
    [items, filterState]
  );
  const activeCount = countActiveFilters(filterState);

  function handleApplyFilter(next: CatalogFilterState) {
    setFilterState(next);
    setVisibleCount(PAGE_SIZE);
  }

  function handleToggleCompare(card: CatalogCardItem) {
    const res = toggleCompareTrayItem({
      slug: card.slug,
      name: card.name,
      kind: card.compareKind,
    });
    setCompareSlugs(res.items.map((x) => x.slug));
  }

  const visibleItems = filteredItems.slice(0, visibleCount);
  const hasMore = visibleCount < filteredItems.length;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-50 sm:text-3xl">{title}</h1>
          <span className="tabular-nums rounded-full border border-naval-border bg-naval-surface px-3 py-1 text-xs font-semibold text-slate-300">
            {filteredItems.length}
          </span>
          {subtitleTag ? (
            <span className="hidden rounded-lg border border-naval-border bg-naval-surface px-3 py-1 text-xs text-slate-400 sm:inline-block">
              {subtitleTag}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {activeCount > 0 ? (
            <button
              type="button"
              onClick={() => handleApplyFilter(EMPTY_FILTER_STATE)}
              className="rounded-lg border border-naval-border-strong bg-naval-surface px-3 py-2 text-xs font-semibold text-slate-300 hover:border-blue-500"
            >
              Reset ({activeCount})
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="rounded-lg border border-naval-border-strong bg-naval-surface px-4 py-2 text-sm font-semibold text-slate-100 transition-colors hover:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Filter{activeCount > 0 ? ` (${activeCount})` : ""}
          </button>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-naval-border bg-naval-surface p-8 text-center">
          <p className="text-sm text-slate-300">{emptyMessage}</p>
          {activeCount > 0 ? (
            <button
              type="button"
              onClick={() => handleApplyFilter(EMPTY_FILTER_STATE)}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Reset filters
            </button>
          ) : null}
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
                Load more ({filteredItems.length - visibleItems.length} remaining)
              </button>
            </div>
          ) : null}
        </>
      )}

      <FilterDrawer
        open={drawerOpen}
        title={`Filter ${title}`}
        options={filterOptions}
        activeFilter={filterState}
        onClose={() => setDrawerOpen(false)}
        onApply={handleApplyFilter}
      />
    </div>
  );
}
