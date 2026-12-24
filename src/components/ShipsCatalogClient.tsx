"use client";

import { useState, useEffect } from "react";
import { CatalogCard, type CatalogCardItem } from "./CatalogCard";
import type { ShipSummary } from "@/lib/catalog-queries";

interface ShipsCatalogClientProps {
  ships: ShipSummary[];
}

const PAGE_SIZE = 18;
const COMPARE_STORAGE_KEY = "mwstats_compare_tray_v1";

export function ShipsCatalogClient({ ships }: ShipsCatalogClientProps) {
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

  const visibleShips = ships.slice(0, visibleCount);
  const hasMore = visibleCount < ships.length;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-50 sm:text-3xl">Ships</h1>
          <span className="tabular-nums rounded-full border border-naval-border bg-naval-surface px-3 py-1 text-xs font-semibold text-slate-300">
            {ships.length}
          </span>
        </div>
        <span className="rounded-lg border border-naval-border bg-naval-surface px-3 py-1.5 text-xs text-slate-400">
          Dataset: Modern Warships v0.110.2
        </span>
      </div>

      {ships.length === 0 ? (
        <div className="rounded-xl border border-naval-border bg-naval-surface p-8 text-center">
          <p className="text-sm text-slate-300">
            Belum ada data kapal di database lokal.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visibleShips.map((ship) => {
              const cardItem: CatalogCardItem = {
                slug: ship.slug,
                name: ship.name,
                type: ship.type,
                rarity: ship.rarity,
                tier: ship.tier,
                imagePath: ship.imagePath,
                href: `/ships/${ship.slug}`,
                compareKind: "ship",
              };
              return (
                <CatalogCard
                  key={ship.slug}
                  item={cardItem}
                  isInCompare={compareSlugs.includes(ship.slug)}
                  onToggleCompare={handleToggleCompare}
                />
              );
            })}
          </div>

          {hasMore ? (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="rounded-lg border border-naval-border-strong bg-naval-surface px-6 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:border-blue-500 hover:bg-naval-hover focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Load more ({ships.length - visibleShips.length} remaining)
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
