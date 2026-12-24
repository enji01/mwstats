"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { EntityImage } from "./EntityImage";
import { getRarityColor } from "@/lib/nav-config";
import { formatStatNumber, getSlotCategoryLabel } from "@/lib/combat-stats";
import type { UuvDetailRecord, StatValuePair } from "@/lib/catalog-queries";

const COMPARE_STORAGE_KEY = "mwstats_compare_tray_v1";

function formatPair(pair: StatValuePair | undefined, upgraded: boolean, decimals = 0): string {
  if (!pair) return "–";
  const raw = upgraded ? (pair.max ?? pair.base) : (pair.base ?? pair.max);
  if (raw === null || raw === undefined || raw === "") return "–";
  if (typeof raw === "number") {
    const formatted = formatStatNumber(raw, decimals);
    return pair.unit ? `${formatted} ${pair.unit}` : formatted;
  }
  return pair.unit ? `${String(raw)} ${pair.unit}` : String(raw);
}

export function UuvDetailView({ item }: { item: UuvDetailRecord }) {
  const [upgraded, setUpgraded] = useState(false);
  const [isInCompare, setIsInCompare] = useState(false);
  const rarityColor = getRarityColor(item.rarity);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
      if (!raw) return;
      const list = JSON.parse(raw) as Array<{ slug: string }>;
      setIsInCompare(Array.isArray(list) && list.some((x) => x.slug === item.slug));
    } catch {
      // Ignore
    }
  }, [item.slug]);

  function handleToggleCompare() {
    try {
      const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
      const existing: Array<{ slug: string; name: string; kind: string }> = raw
        ? JSON.parse(raw)
        : [];
      const exists = existing.some((x) => x.slug === item.slug);
      let next = existing;
      if (exists) {
        next = existing.filter((x) => x.slug !== item.slug);
      } else {
        const compatible = existing.length === 0 || existing[0].kind === "uuv";
        const base = compatible ? existing : [];
        if (base.length < 3) {
          next = [...base, { slug: item.slug, name: item.name, kind: "uuv" }];
        }
      }
      window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(next));
      setIsInCompare(next.some((x) => x.slug === item.slug));
      window.dispatchEvent(new Event("mwstats-compare-updated"));
    } catch {
      // Ignore
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/uuvs"
          className="inline-flex items-center gap-2 rounded-lg border border-naval-border bg-naval-surface px-3.5 py-2 text-sm font-medium text-slate-200 hover:border-blue-500"
        >
          <span>&larr;</span>
          <span>Unmanned Vessels</span>
        </Link>

        <button
          type="button"
          onClick={handleToggleCompare}
          className={`rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
            isInCompare
              ? "border-blue-500 bg-blue-600/20 text-blue-300"
              : "border-naval-border-strong bg-naval-surface text-slate-100 hover:border-blue-500"
          }`}
        >
          {isInCompare ? "In Compare" : "Compare"}
        </button>
      </div>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-naval-border bg-naval-surface lg:col-span-5">
          <div className="relative aspect-[16/9] w-full bg-naval-inset">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-10 h-0 w-0 border-r-[42px] border-t-[42px] border-r-transparent"
              style={{ borderTopColor: rarityColor }}
            />
            <EntityImage
              src={item.imagePath}
              alt={item.name}
              subtitle={`${item.rarity} · ${item.type} · Tier ${item.tier}`}
            />
          </div>
          <div className="p-5">
            <h1 className="text-2xl font-bold text-slate-50">{item.name}</h1>
            <p className="mt-1 text-sm text-slate-400">
              <span style={{ color: rarityColor }}>{item.rarity}</span> · {item.type} · Tier {item.tier}
            </p>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-naval-border bg-naval-surface p-5 lg:col-span-7">
          <h2 className="text-sm font-semibold text-slate-200">Characteristics</h2>
          <table className="w-full text-sm">
            <tbody className="divide-y divide-naval-border">
              {Object.entries(item.characteristics).map(([k, v]) => (
                <tr key={k}>
                  <td className="py-1.5 text-slate-400">{k}</td>
                  <td className="py-1.5 text-right font-medium text-slate-100">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {Object.keys(item.shop).length > 0 ? (
            <div className="border-t border-naval-border pt-3">
              <h2 className="text-sm font-semibold text-slate-200">Shop</h2>
              <table className="mt-2 w-full text-sm">
                <tbody className="divide-y divide-naval-border">
                  {Object.entries(item.shop).map(([k, v]) => (
                    <tr key={k}>
                      <td className="py-1.5 text-slate-400">{k}</td>
                      <td className="tabular-nums py-1.5 text-right font-medium text-slate-100">
                        {v}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-50">Statistics</h2>
          <button
            type="button"
            role="switch"
            aria-checked={upgraded}
            aria-label="Toggle UUV upgrade"
            onClick={() => setUpgraded((prev) => !prev)}
            className={`rounded-full border px-3.5 py-1 text-xs font-bold transition-colors ${
              upgraded
                ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                : "border-naval-border-strong bg-naval-surface text-slate-400"
            }`}
          >
            UP {upgraded ? "ON" : "OFF"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-naval-border bg-naval-surface p-5">
            <h3 className="mb-3 text-base font-semibold text-slate-100">Hull Statistics</h3>
            <table className="w-full text-sm">
              <tbody className="divide-y divide-naval-border">
                <tr>
                  <td className="py-2 text-slate-400">Health</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-slate-100">
                    {formatPair(item.stats.health, upgraded, 0)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-slate-400">Speed</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-slate-100">
                    {formatPair(item.stats.speed, upgraded, 2)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-slate-400">Maneuvering ability</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-slate-100">
                    {formatPair(item.stats.maneuveringAbility, upgraded, 2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-naval-border bg-naval-surface p-5">
            <h3 className="mb-3 text-base font-semibold text-slate-100">
              DPM &amp; Burst Damage
            </h3>
            <table className="w-full text-sm">
              <tbody className="divide-y divide-naval-border">
                <tr>
                  <td className="py-2 text-slate-200">Maximum potential DPM</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-slate-100">
                    {formatStatNumber(upgraded ? item.dpmMax : item.dpmBase)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 text-slate-400">Burst damage</td>
                  <td className="tabular-nums py-2 text-right font-semibold text-slate-100">
                    {formatStatNumber(upgraded ? item.burstMax : item.burstBase)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {item.slots.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-50">Modules</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {item.slots.map((slot) => (
              <Link
                key={`${slot.slotOrder}-${slot.defaultItemSlug}`}
                href={`/modules/${slot.slotCategory}/${slot.defaultItemSlug}`}
                className="rounded-xl border border-naval-border bg-naval-surface p-4 hover:border-blue-500"
              >
                <div className="flex items-center justify-between">
                  <span className="tabular-nums rounded bg-slate-100 px-2 py-0.5 text-xs font-extrabold text-slate-900">
                    {slot.count}X
                  </span>
                  {slot.locked ? (
                    <span className="rounded bg-amber-500/90 px-2 py-0.5 text-[11px] font-bold text-slate-950">
                      LOCKED
                    </span>
                  ) : null}
                </div>
                <p className="mt-3 text-xs text-slate-400">
                  {getSlotCategoryLabel(slot.slotCategory)}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-100">
                  {slot.defaultItemName}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
